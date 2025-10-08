'use server';
/**
 * @fileOverview A flow to extract booking data from a CSV file.
 *
 * - extractBookingDataFromCsv - A function that handles the extraction of booking data from a CSV file.
 * - ExtractBookingDataFromCsvInput - The input type for the extractBookingDataFromCsv function.
 * - ExtractBookingDataFromCsvOutput - The return type for the extractBookingDataFromCsv function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractBookingDataFromCsvInputSchema = z.object({
  csvDataUri: z
    .string()
    .describe(
      "A CSV file containing passenger booking data, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractBookingDataFromCsvInput = z.infer<typeof ExtractBookingDataFromCsvInputSchema>;

const ExtractBookingDataFromCsvOutputSchema = z.array(z.object({
  Booking_ID: z.number().describe('The booking ID.'),
  Seats: z.string().describe('A comma-separated list of seats for the booking.'),
}));
export type ExtractBookingDataFromCsvOutput = z.infer<typeof ExtractBookingDataFromCsvOutputSchema>;

export async function extractBookingDataFromCsv(input: ExtractBookingDataFromCsvInput): Promise<ExtractBookingDataFromCsvOutput> {
  return extractBookingDataFromCsvFlow(input);
}

const extractBookingDataPrompt = ai.definePrompt({
  name: 'extractBookingDataPrompt',
  input: {schema: ExtractBookingDataFromCsvInputSchema},
  output: {schema: ExtractBookingDataFromCsvOutputSchema},
  prompt: `You are a data extraction expert. Your job is to extract booking data from a CSV file.

The CSV file data is provided below:

{{media url=csvDataUri}}

Extract the following information from the CSV data and return it in JSON format:

- Booking_ID (number)
- Seats (comma-separated list, e.g., A1,B2,C20)

Ensure that the Booking_ID is converted to a number and the Seats are returned as a comma-separated string.

Return the data as a JSON array of objects, where each object represents a booking. Each object should have the Booking_ID and Seats as keys.

Example:
[
  {
    "Booking_ID": 123,
    "Seats": "A1,B2,C3"
  },
  {
    "Booking_ID": 456,
    "Seats": "D4,E5,F6"
  }
]
`,
});

const extractBookingDataFromCsvFlow = ai.defineFlow(
  {
    name: 'extractBookingDataFromCsvFlow',
    inputSchema: ExtractBookingDataFromCsvInputSchema,
    outputSchema: ExtractBookingDataFromCsvOutputSchema,
  },
  async input => {
    const {output} = await extractBookingDataPrompt(input);
    return output!;
  }
);
