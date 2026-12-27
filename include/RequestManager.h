#ifndef REQUEST_MANAGER_H
#define REQUEST_MANAGER_H

#include "Ticket.h"

class StorageManager;

// Manages pending booking requests using a manually implemented Queue (FIFO).
class RequestManager {
private:
    struct Node {
        Ticket data;
        Node* next;

        explicit Node(const Ticket& ticket) : data(ticket), next(nullptr) {}
    };

    Node* front;
    Node* rear;
    int requestCount;

    friend class StorageManager;

public:
    RequestManager();
    ~RequestManager();

    RequestManager(const RequestManager&) = delete;
    RequestManager& operator=(const RequestManager&) = delete;

    bool enqueue(const Ticket& ticket);
    bool dequeue(Ticket& processedTicket);
    bool peekFront(Ticket& frontTicket) const;
    void displayPendingRequests() const;
    bool isEmpty() const;
    int countRequests() const;
    bool requestExists(int ticketID) const;
    int getHighestTicketID() const;
    void clear();
};

#endif
