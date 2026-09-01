import { BookingForm } from "@/components/booking-form";

export default function BookingPage() {
  return (
    <main className="container py-16">
      <h1 className="font-display text-2xl font-semibold">Book an appointment</h1>
      <div className="mt-10 max-w-2xl">
        <BookingForm />
      </div>
    </main>
  );
}
