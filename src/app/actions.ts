'use server';

import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/firebase';
import type { BoardingSequenceItem, PastRun, PastRunClient } from '@/lib/types';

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

export async function getPastRuns(): Promise<PastRunClient[]> {
    const runsCollection = collection(db, 'boarding_runs');
    const q = query(runsCollection, orderBy('createdAt', 'desc'));
    const runsSnapshot = await getDocs(q);
    
    const runsList = runsSnapshot.docs.map(doc => {
      const data = doc.data() as Omit<PastRun, 'id'>;
      const createdAt = data.createdAt as Timestamp;
      return {
        id: doc.id,
        createdAt: createdAt ? new Date(createdAt.seconds * 1000).toISOString() : new Date().toISOString(),
        sequence: data.sequence,
      };
    }) as PastRunClient[];

    return runsList;
}
