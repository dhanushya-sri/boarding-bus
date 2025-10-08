'use server';

import { collection, addDoc, serverTimestamp, getDocs, query, orderBy } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/firebase';
import type { BoardingSequenceItem, PastRun } from '@/lib/types';

export async function saveBoardingSequence(sequence: BoardingSequenceItem[]) {
  try {
    if (!sequence || sequence.length === 0) {
      throw new Error('Sequence is empty and cannot be saved.');
    }

    await addDoc(collection(db, 'boarding_runs'), {
      createdAt: serverTimestamp(),
      sequence: sequence,
    });

    revalidatePath('/history');
    return { success: true, message: 'Sequence saved successfully!' };
  } catch (error) {
    console.error('Error saving to Firestore:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, message: `Failed to save sequence: ${errorMessage}` };
  }
}

export async function getPastRuns(): Promise<PastRun[]> {
    const runsCollection = collection(db, 'boarding_runs');
    const q = query(runsCollection, orderBy('createdAt', 'desc'));
    const runsSnapshot = await getDocs(q);
    const runsList = runsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as PastRun[];
    return runsList;
}
