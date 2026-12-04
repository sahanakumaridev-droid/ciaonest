import BookingsTablePage from './BookingsTablePage';

export function BookingsList() {
  return (
    <BookingsTablePage
      title="All Bookings"
      description="Student inquiries and viewing requests on your properties."
      emptyMessage="No bookings yet."
    />
  );
}

export function BookingsInquiries() {
  return (
    <BookingsTablePage
      title="New Inquiries"
      description="Students who sent an inquiry — schedule a viewing when ready."
      statusFilter="INQUIRY_SENT"
      lockStatusFilter
      emptyMessage="No new inquiries."
    />
  );
}

export function BookingsScheduled() {
  return (
    <BookingsTablePage
      title="Scheduled Viewings"
      description="Upcoming property viewings with students."
      statusFilter="VIEWING_SCHEDULED"
      lockStatusFilter
      emptyMessage="No scheduled viewings."
    />
  );
}

export function BookingsCompleted() {
  return (
    <BookingsTablePage
      title="Completed Viewings"
      description="Viewings that have been completed."
      statusFilter="VIEWING_COMPLETED"
      lockStatusFilter
      emptyMessage="No completed viewings."
    />
  );
}

export function BookingsBooked() {
  return (
    <BookingsTablePage
      title="Booked Students"
      description="Students who completed a viewing and were confirmed as booked."
      statusFilter="BOOKED"
      lockStatusFilter
      emptyMessage="No booked students yet."
    />
  );
}

export function BookingsCancelled() {
  return (
    <BookingsTablePage
      title="Cancelled"
      description="Bookings that were cancelled."
      statusFilter="CANCELLED"
      lockStatusFilter
      emptyMessage="No cancelled bookings."
    />
  );
}

export default BookingsList;
