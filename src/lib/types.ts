import type { Timestamp } from "firebase/firestore";

export type Booking = {
  Booking_ID: number;
  Seats: string;
};

export type BoardingSequenceItem = {
  seq: number;
  Booking_ID: number;
};

export type PastRun = {
  id: string;
  createdAt: Timestamp;
  sequence: BoardingSequenceItem[];
};

export type PastRunClient = {
  id: string;
  createdAt: string; // ISO string
  sequence: BoardingSequenceItem[];
};
