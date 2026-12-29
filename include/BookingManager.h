#ifndef BOOKING_MANAGER_H
#define BOOKING_MANAGER_H

#include "Ticket.h"

class StorageManager;

// Manages confirmed tickets using a manually implemented Singly Linked List.
class BookingManager {
private:
    struct Node {
        Ticket data;
        Node* next;

        explicit Node(const Ticket& ticket) : data(ticket), next(nullptr) {}
    };

    Node* head;
    Node* tail;
    int ticketCount;

    friend class StorageManager;

public:
    BookingManager();
    ~BookingManager();

    BookingManager(const BookingManager&) = delete;
    BookingManager& operator=(const BookingManager&) = delete;

    bool addTicket(const Ticket& ticket);
    void displayAllTickets() const;
    bool searchTicket(int ticketID, Ticket& foundTicket) const;
    bool deleteTicket(int ticketID);
    bool deleteTicket(int ticketID, Ticket& removedTicket);
    int countTickets() const;
    bool ticketExists(int ticketID) const;
    int getHighestTicketID() const;
    void clear();
};

#endif
