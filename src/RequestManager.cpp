#include "RequestManager.h"
#include <iomanip>
#include <iostream>

using namespace std;

namespace {

string truncateField(const string& text, size_t maxWidth) {
    if (text.length() <= maxWidth) {
        return text;
    }
    if (maxWidth <= 3) {
        return text.substr(0, maxWidth);
    }
    return text.substr(0, maxWidth - 3) + "...";
}

}

RequestManager::RequestManager() : front(nullptr), rear(nullptr), requestCount(0) {}

RequestManager::~RequestManager() {
    clear();
}

bool RequestManager::enqueue(const Ticket& ticket) {
    if (requestExists(ticket.ticketID)) {
        return false;
    }

    Ticket pendingTicket = ticket;
    pendingTicket.status = "Pending";

    // Insert new node at the rear of the FIFO queue.
    Node* newNode = new Node(pendingTicket);
    if (isEmpty()) {
        front = newNode;
        rear = newNode;
    } else {
        rear->next = newNode;
        rear = newNode;
    }

    requestCount++;
    return true;
}

bool RequestManager::dequeue(Ticket& processedTicket) {
    if (isEmpty()) {
        return false;
    }

    // Remove the node at the front of the queue (FIFO).
    Node* temp = front;
    processedTicket = temp->data;
    front = front->next;

    if (front == nullptr) {
        rear = nullptr;
    }

    delete temp;
    requestCount--;
    return true;
}

bool RequestManager::peekFront(Ticket& frontTicket) const {
    if (isEmpty()) {
        return false;
    }
    frontTicket = front->data;
    return true;
}

void RequestManager::displayPendingRequests() const {
    cout << "\n========================================================================\n";
    cout << "                       PENDING BOOKING REQUESTS\n";
    cout << "========================================================================\n";

    if (isEmpty()) {
        cout << "No pending booking requests in the queue.\n";
        cout << "========================================================================\n";
        return;
    }

    cout << left
         << setw(8) << "ID"
         << setw(20) << "SPECTATOR"
         << setw(22) << "MATCH / EVENT"
         << setw(14) << "MATCH DATE"
         << right << setw(10) << "PRICE" << "\n";
    cout << "--------------------------------------------------------------------------\n";

    // Traverse from front to rear to display requests in FIFO order.
    const Node* current = front;
    while (current != nullptr) {
        const Ticket& t = current->data;
        cout << left
             << setw(8) << t.ticketID
             << setw(20) << truncateField(t.spectatorName, 19)
             << setw(22) << truncateField(t.eventName, 21)
             << setw(14) << truncateField(t.matchDate, 13)
             << right << setw(10) << fixed << setprecision(2)
             << t.ticketPrice << "\n";
        current = current->next;
    }

    cout << "--------------------------------------------------------------------------\n";
    cout << "Total Pending Requests: " << requestCount << "\n";
}

bool RequestManager::isEmpty() const {
    return front == nullptr;
}

int RequestManager::countRequests() const {
    return requestCount;
}

bool RequestManager::requestExists(int ticketID) const {
    const Node* current = front;
    while (current != nullptr) {
        if (current->data.ticketID == ticketID) {
            return true;
        }
        current = current->next;
    }
    return false;
}

int RequestManager::getHighestTicketID() const {
    int maxID = 0;
    const Node* current = front;
    while (current != nullptr) {
        if (current->data.ticketID > maxID) {
            maxID = current->data.ticketID;
        }
        current = current->next;
    }
    return maxID;
}

void RequestManager::clear() {
    // Free every node from front to rear.
    Node* current = front;
    while (current != nullptr) {
        Node* nextNode = current->next;
        delete current;
        current = nextNode;
    }
    front = nullptr;
    rear = nullptr;
    requestCount = 0;
}
