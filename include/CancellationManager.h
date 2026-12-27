#ifndef CANCELLATION_MANAGER_H
#define CANCELLATION_MANAGER_H

#include "Ticket.h"

// Manages cancelled tickets in the current session using a manually implemented Stack (LIFO).
class CancellationManager {
private:
    struct Node {
        Ticket data;
        Node* next;

        explicit Node(const Ticket& ticket) : data(ticket), next(nullptr) {}
    };

    Node* top;
    int cancelledCount;

public:
    CancellationManager();
    ~CancellationManager();

    CancellationManager(const CancellationManager&) = delete;
    CancellationManager& operator=(const CancellationManager&) = delete;

    void push(const Ticket& ticket);
    bool peek(Ticket& recentTicket) const;
    void displayCancelledTickets() const;
    bool pop(Ticket& poppedTicket);
    bool isEmpty() const;
    int countCancelled() const;
    bool ticketExists(int ticketID) const;
    int getHighestTicketID() const;
    void clear();
};

#endif
