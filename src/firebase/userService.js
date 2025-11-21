import {
  collection,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db } from './config';

export const createUserProfile = async (user, additionalData = {}) => {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      const userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || additionalData.name || '',
        phone: additionalData.phone || '',
        balance: 0,
        tier: 'bronze',
        isVerified: false,
        kycStatus: 'pending',
        stats: {
          tasksCompleted: 0,
          totalSMSSent: 0,
          totalEarnings: 0,
          successRate: 0,
          averageSpeed: 0
        },
        settings: {
          notifications: true,
          emailAlerts: true,
          theme: 'light'
        },
        referral: {
          code: generateReferralCode(),
          referredBy: additionalData.referredBy || null,
          totalReferrals: 0,
          referralEarnings: 0
        },
        deviceIds: [],
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp()
      };

      await setDoc(userRef, userData);

      if (additionalData.referredBy) {
        await handleReferralBonus(additionalData.referredBy, user.uid);
      }

      return userData;
    }

    return userDoc.data();
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw new Error('Failed to create user profile');
  }
};

export const getUserProfile = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return { id: userId, ...userDoc.data() };
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw new Error('Failed to fetch user profile');
  }
};

export const updateUserProfile = async (userId, updateData) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...updateData,
      updatedAt: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw new Error('Failed to update profile');
  }
};

const generateReferralCode = () => {
  return 'SMS' + Math.random().toString(36).substr(2, 6).toUpperCase();
};

const handleReferralBonus = async (referrerCode, newUserId) => {
  try {
    const q = query(
      collection(db, 'users'),
      where('referral.code', '==', referrerCode)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return;
    
    const referrerDoc = snapshot.docs[0];
    const referrerId = referrerDoc.id;
    
    const bonusAmount = 50;
    await updateDoc(doc(db, 'users', referrerId), {
      balance: increment(bonusAmount),
      'referral.totalReferrals': increment(1),
      'referral.referralEarnings': increment(bonusAmount)
    });

    await addDoc(collection(db, 'referrals'), {
      referrerId,
      referredUserId: newUserId,
      bonusAmount,
      status: 'completed',
      createdAt: serverTimestamp()
    });

    await addDoc(collection(db, 'transactions'), {
      userId: referrerId,
      type: 'credit',
      amount: bonusAmount,
      description: 'Referral bonus',
      status: 'completed',
      createdAt: serverTimestamp()
    });

  } catch (error) {
    console.error('Error handling referral bonus:', error);
  }
};

export const getReferralData = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    const userData = userDoc.data();

    const q = query(
      collection(db, 'referrals'),
      where('referrerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    
    const referrals = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const referralData = doc.data();
        const referredUserDoc = await getDoc(doc(db, 'users', referralData.referredUserId));
        return {
          id: doc.id,
          ...referralData,
          referredUser: referredUserDoc.exists() ? {
            name: referredUserDoc.data().name,
            email: referredUserDoc.data().email
          } : null
        };
      })
    );

    return {
      referralCode: userData.referral?.code,
      totalReferrals: userData.referral?.totalReferrals || 0,
      referralEarnings: userData.referral?.referralEarnings || 0,
      referrals
    };
  } catch (error) {
    console.error('Error fetching referral data:', error);
    throw new Error('Failed to fetch referral data');
  }
};

export const checkAdminRole = async (userId) => {
  try {
    const adminDoc = await getDoc(doc(db, 'admins', userId));
    return adminDoc.exists();
  } catch (error) {
    console.error('Error checking admin role:', error);
    return false;
  }
};

export const claimDailyBonus = async (userId) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const q = query(
      collection(db, 'dailyBonuses'),
      where('userId', '==', userId),
      where('date', '>=', today)
    );
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      throw new Error('Daily bonus already claimed today');
    }

    const userDoc = await getDoc(doc(db, 'users', userId));
    const userData = userDoc.data();
    const currentStreak = userData.dailyStreak || 0;
    
    const baseBonus = 5;
    const streakBonus = Math.min(currentStreak, 7) * 2;
    const totalBonus = baseBonus + streakBonus;

    await updateDoc(doc(db, 'users', userId), {
      balance: increment(totalBonus),
      dailyStreak: increment(1),
      lastBonusClaim: serverTimestamp()
    });

    await addDoc(collection(db, 'dailyBonuses'), {
      userId,
      amount: totalBonus,
      streak: currentStreak + 1,
      date: today,
      claimedAt: serverTimestamp()
    });

    return {
      amount: totalBonus,
      streak: currentStreak + 1,
      nextBonus: baseBonus + Math.min(currentStreak + 1, 7) * 2
    };
  } catch (error) {
    console.error('Error claiming daily bonus:', error);
    throw error;
  }
};

export const getDailyBonusStatus = async (userId) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const q = query(
      collection(db, 'dailyBonuses'),
      where('userId', '==', userId),
      where('date', '>=', today)
    );
    const snapshot = await getDocs(q);
    
    const userDoc = await getDoc(doc(db, 'users', userId));
    const userData = userDoc.data();
    const currentStreak = userData.dailyStreak || 0;
    
    const baseBonus = 5;
    const nextBonus = baseBonus + Math.min(currentStreak, 7) * 2;
    
    return {
      canClaim: snapshot.empty,
      currentStreak,
      nextBonus,
      lastClaim: userData.lastBonusClaim?.toDate() || null
    };
  } catch (error) {
    console.error('Error getting daily bonus status:', error);
    return { canClaim: false, currentStreak: 0, nextBonus: 5 };
  }
};

