'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PastRunClient } from '@/lib/types';
import { Calendar, Hash } from 'lucide-react';

interface HistoryPageProps {
  initialRuns: PastRunClient[];
}

export function HistoryPage({ initialRuns }: HistoryPageProps) {
  if (initialRuns.length === 0) {
    return (
      <div className="container max-w-4xl py-10">
        <div className="flex items-center justify-center rounded-lg border border-dashed p-12 text-center">
            <div className="flex flex-col items-center gap-2">
                <h2 className="text-2xl font-semibold tracking-tight">No Saved Runs</h2>
                <p className="text-sm text-muted-foreground">
                    You haven't saved any boarding sequences yet.
                </p>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Boarding History</h1>
        <p className="text-muted-foreground">Review your previously generated and saved boarding sequences.</p>
      </div>
      <Accordion type="single" collapsible className="w-full">
        {initialRuns.map((run) => (
          <AccordionItem value={run.id} key={run.id}>
            <AccordionTrigger className="hover:no-underline">
              <div className="flex flex-1 items-center justify-between pr-4">
                  <div className='flex items-center gap-4'>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">
                      {new Date(run.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Hash className="h-3 w-3" />
                    <span>{run.sequence.length} Bookings</span>
                  </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Sequence</TableHead>
                    <TableHead>Booking ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {run.sequence.map((item) => (
                    <TableRow key={item.seq}>
                      <TableCell className="font-medium">{item.seq}</TableCell>
                      <TableCell>{item.Booking_ID}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
