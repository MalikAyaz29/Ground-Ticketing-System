#include "CancellationManager.h"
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

CancellationManager::CancellationManager() : top(nullptr), cancelledCount(0) {}

CancellationManager::~CancellationManager() {
    clear();
}

void CancellationManager::push(const Ticket& ticket) {
    Ticket cancelledTicket = ticket;
    cancelledTicket.status = "Cancelled";

    // Push new node onto the top of the LIFO stack.
    Node* newNode = new Node(cancelledTicket);
    newNode->next = top;
    top = newNode;
    cancelledCount++;
}

bool CancellationManager::peek(Ticket& recentTicket) const {
    if (isEmpty()) {
        return false;
    }
    recentTicket = top->data;
    return true;
}

void CancellationManager::displayCancelledTickets() const {
    cout << "\n=======\n";
    cout << "                    CANCELLED TICKETS (MOST RECENT FIRST)\n";
    cout << "=========\n";

    if (isEmpty()) {
        cout << "No tickets have been cancelled in this session.\n";
        cout << "========================================================================\n";
        return;
    }

    Ticket mostRecent;
    if (peek(mostRecent)) {
        cout << "Most Recently Cancelled -> ID: " << mostRecent.ticketID
             << " | Spectator: " << mostRecent.spectatorName
             << " | Event: " << mostRecent.eventName << "\n";
        cout << "--------------------------------------------------------------------------\n";
    }

    cout << left
         << setw(8) << "ID"
         << setw(20) << "SPECTATOR"
         << setw(22) << "MATCH / EVENT"
         << setw(14) << "MATCH DATE"
         << right << setw(10) << "PRICE" << "\n";
    cout << "--------------------------------------------------------------------------\n";

    // Traverse from top downwards so the most recently cancelled ticket appears first (LIFO).
    const Node* current = top;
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
    cout << "Total Cancelled Tickets (Current Session): " << cancelledCount << "\n";
}

bool CancellationManager::pop(Ticket& poppedTicket) {
    if (isEmpty()) {
        return false;
    }

    // Pop and free the top node of the stack.
    Node* temp = top;
    poppedTicket = temp->data;
    top = top->next;
    delete temp;
    cancelledCount--;
    return true;
}

bool CancellationManager::isEmpty() const {
    return top == nullptr;
}

int CancellationManager::countCancelled() const {
    return cancelledCount;
}

bool CancellationManager::ticketExists(int ticketID) const {
    const Node* current = top;
    while (current != nullptr) {
        if (current->data.ticketID == ticketID) {
            return true;
        }
        current = current->next;
    }
    return false;
}

int CancellationManager::getHighestTicketID() const {
    int maxID = 0;
    const Node* current = top;
    while (current != nullptr) {
        if (current->data.ticketID > maxID) {
            maxID = current->data.ticketID;
        }
        current = current->next;
    }
    return maxID;
}

void CancellationManager::clear() {
    // Free every node directly without copying Ticket strings on pop.
    Node* current = top;
    while (current != nullptr) {
        Node* nextNode = current->next;
        delete current;
        current = nextNode;
    }
    top = nullptr;
    cancelledCount = 0;
}
