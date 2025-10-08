
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Papa from 'papaparse';
import { generateBoardingSequence } from '@/lib/boarding';
import { saveBoardingSequence } from '@/app/actions';
import type { Booking, BoardingSequenceItem } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, Plus, Trash2, Rocket, Save, Loader2, FileWarning, ArrowRight, ListChecks } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

const manualFormSchema = z.object({
  bookingId: z.coerce.number({invalid_type_error: 'ID must be a number.'}).int().positive('ID must be a positive number.'),
  seats: z.string().min(1, 'Seats cannot be empty.').regex(/^[A-Za-z]\d+(\s*,\s*[A-Za-z]\d+)*$/, 'Invalid format. Example: A1, B12, C3'),
});

export default function BoardingGeniusPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [sequence, setSequence] = useState<BoardingSequenceItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingCsv, setIsLoadingCsv] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof manualFormSchema>>({
    resolver: zodResolver(manualFormSchema),
    defaultValues: {
      bookingId: '' as any, // react-hook-form expects a string for a number input initially
      seats: '',
    },
  });

  function handleAddBooking(values: z.infer<typeof manualFormSchema>) {
    if (bookings.some(b => b.Booking_ID === values.bookingId)) {
      form.setError('bookingId', { type: 'manual', message: 'This Booking ID already exists.' });
      return;
    }
    const newBooking: Booking = { Booking_ID: values.bookingId, Seats: values.seats.toUpperCase().replace(/\s/g, '') };
    setBookings(prev => [...prev, newBooking]);
    form.reset();
  }

  function handleRemoveBooking(bookingId: number) {
    setBookings(prev => prev.filter(b => b.Booking_ID !== bookingId));
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv') {
      toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please upload a CSV file.' });
      return;
    }

    setIsLoadingCsv(true);
    setBookings([]);
    setSequence([]);

    try {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const requiredFields = ['Booking_ID', 'Seats'];
          if (!results.meta.fields || !requiredFields.every(field => results.meta.fields?.includes(field))) {
            toast({
              variant: 'destructive',
              title: 'Invalid CSV Header',
              description: "CSV must include 'Booking_ID' and 'Seats' columns.",
            });
            setIsLoadingCsv(false);
            return;
          }
          
          const parsedData = results.data as any[];
          const validBookings: Booking[] = [];
          const invalidRows: any[] = [];

          parsedData.forEach((row, index) => {
            const bookingId = Number(row.Booking_ID);
            const seats = row.Seats;

            if (!isNaN(bookingId) && bookingId > 0 && seats && typeof seats === 'string' && /^[A-Za-z]\d+(\s*,\s*[A-Za-z]\d+)*$/.test(seats)) {
              if (!validBookings.some(b => b.Booking_ID === bookingId)) {
                validBookings.push({ Booking_ID: bookingId, Seats: seats.toUpperCase().replace(/\s/g, '') });
              }
            } else {
              invalidRows.push({ ...row, originalRow: index + 2 });
            }
          });

          if (invalidRows.length > 0) {
            console.warn("Skipped invalid rows:", invalidRows);
            toast({
              variant: 'destructive',
              title: 'Invalid Rows Skipped',
              description: `${invalidRows.length} rows had formatting issues and were skipped.`,
            });
          }

          if (validBookings.length === 0) {
            toast({
              variant: 'destructive',
              title: 'No Valid Data',
              description: 'No valid booking data could be parsed from the file.',
            });
          } else {
             setBookings(validBookings);
             toast({ title: 'CSV Processed', description: `${validBookings.length} bookings loaded.` });
          }
          setIsLoadingCsv(false);
        },
        error: (error) => {
          console.error('CSV parsing error:', error);
          toast({ variant: 'destructive', title: 'Parsing Error', description: 'Failed to parse the CSV file.' });
          setIsLoadingCsv(false);
        }
      });
    } catch (error) {
      console.error('File processing error:', error);
      toast({ variant: 'destructive', title: 'File Error', description: 'Could not process the selected file.' });
      setIsLoadingCsv(false);
    }
    event.target.value = '';
  }

  function handleGenerateSequence() {
    if (bookings.length === 0) {
      toast({ variant: 'destructive', title: 'No Bookings', description: 'Please add some bookings before generating a sequence.' });
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      const newSequence = generateBoardingSequence(bookings);
      setSequence(newSequence);
      setIsGenerating(false);
      toast({ title: 'Sequence Generated', description: 'The optimal boarding sequence is ready.' });
    }, 500);
  }

  async function handleSaveSequence() {
    if (sequence.length === 0) {
      toast({ variant: 'destructive', title: 'No Sequence', description: 'Please generate a sequence before saving.' });
      return;
    }
    setIsSaving(true);
    const result = await saveBoardingSequence(sequence);
    if (result.success) {
      toast({ title: 'Sequence Saved', description: 'Redirecting to history...' });
      router.push('/history');
    } else {
      toast({ variant: 'destructive', title: 'Save Failed', description: result.message });
      setIsSaving(false);
    }
    // No need to set isSaving to false on success, as we are navigating away
  }

  return (
    <div className="container mx-auto p-4 py-8 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
            Boarding Genius
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Generate optimal bus boarding sequences in a flash.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="flex flex-col gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ListChecks />1. Input Bookings</CardTitle>
                <CardDescription>Add bookings via CSV upload or manual entry. Using CSV will clear any manual entries.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="manual" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="manual"><Plus className="mr-1.5 h-4 w-4" />Manual Entry</TabsTrigger>
                    <TabsTrigger value="csv"><Upload className="mr-1.5 h-4 w-4" />CSV Upload</TabsTrigger>
                  </TabsList>
                  <TabsContent value="manual" className="pt-4">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleAddBooking)} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                        <FormField control={form.control} name="bookingId" render={({ field }) => (
                          <FormItem className="sm:col-span-1">
                            <FormLabel>Booking ID</FormLabel>
                            <FormControl><Input type="number" placeholder="e.g., 101" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="seats" render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Seats (comma-separated)</FormLabel>
                            <FormControl><Input placeholder="e.g., A1,B12,C3" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="submit" className="w-full sm:col-span-3"><Plus className="mr-2 h-4 w-4" />Add Booking</Button>
                      </form>
                    </Form>
                  </TabsContent>
                  <TabsContent value="csv" className="pt-4">
                     <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg text-center">
                        <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Upload CSV File</h3>
                        <p className="text-sm text-muted-foreground mb-4">File should contain 'Booking_ID' and 'Seats' columns.</p>
                        <Button asChild variant="outline">
                           <label htmlFor="csv-upload" className="cursor-pointer">
                           {isLoadingCsv ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                            {isLoadingCsv ? 'Processing...' : 'Choose File'}
                           </label>
                        </Button>
                        <Input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileChange} disabled={isLoadingCsv} />
                     </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {bookings.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Current Bookings ({bookings.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booking ID</TableHead>
                          <TableHead>Seats</TableHead>
                          <TableHead className="text-right"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map(b => (
                          <TableRow key={b.Booking_ID}>
                            <TableCell className="font-medium">{b.Booking_ID}</TableCell>
                            <TableCell>{b.Seats}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveBooking(b.Booking_ID)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleGenerateSequence} disabled={isGenerating || bookings.length === 0} className="w-full">
                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
                    {isGenerating ? 'Generating...' : 'Generate Sequence'}
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
          
          <div className="lg:sticky top-24">
            <Card className="min-h-[300px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Rocket />2. Boarding Sequence</CardTitle>
                <CardDescription>The optimal boarding order will appear here after generation.</CardDescription>
              </CardHeader>
              <CardContent>
                {sequence.length > 0 ? (
                  <ScrollArea className="h-96">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[120px]">Sequence</TableHead>
                          <TableHead>Booking ID</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sequence.map(item => (
                          <TableRow key={item.seq}>
                            <TableCell className="font-medium">{item.seq}</TableCell>
                            <TableCell>{item.Booking_ID}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-96">
                    <FileWarning className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">No Sequence Generated</h3>
                    <p className="text-sm text-muted-foreground">Add bookings and click "Generate Sequence" to start.</p>
                  </div>
                )}
              </CardContent>
              {sequence.length > 0 && (
                <CardFooter>
                  <Button onClick={handleSaveSequence} disabled={isSaving} className="w-full">
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    {isSaving ? 'Saving...' : 'Save to Cloud'}
                  </Button>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

    