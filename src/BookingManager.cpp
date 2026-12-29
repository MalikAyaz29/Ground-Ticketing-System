#include "BookingManager.h"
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

BookingManager::BookingManager() : head(nullptr), tail(nullptr), ticketCount(0) {}

BookingManager::~BookingManager() {
    clear();
}

bool BookingManager::addTicket(const Ticket& ticket) {
    if (ticketExists(ticket.ticketID)) {
        return false;
    }

    Ticket confirmedTicket = ticket;
    confirmedTicket.status = "Confirmed";

    // Append new node to the tail of the singly linked list.
    Node* newNode = new Node(confirmedTicket);
    if (head == nullptr) {
        head = newNode;
        tail = newNode;
    } else {
        tail->next = newNode;
        tail = newNode;
    }

    ticketCount++;
    return true;
}

void BookingManager::displayAllTickets() const {
    cout << "\n========================================================================\n";
    cout << "                          CONFIRMED TICKETS\n";
    cout << "========================================================================\n";

    if (head == nullptr) {
        cout << "No confirmed tickets found.\n";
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

    // Traverse the singly linked list from head to tail.
    const Node* current = head;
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
    cout << "Total Confirmed Tickets: " << ticketCount << "\n";
}

bool BookingManager::searchTicket(int ticketID, Ticket& foundTicket) const {
    const Node* current = head;
    while (current != nullptr) {
        if (current->data.ticketID == ticketID) {
            foundTicket = current->data;
            return true;
        }
        current = current->next;
    }
    return false;
}

bool BookingManager::deleteTicket(int ticketID) {
    Ticket discarded;
    return deleteTicket(ticketID, discarded);
}

bool BookingManager::deleteTicket(int ticketID, Ticket& removedTicket) {
    if (head == nullptr) {
        return false;
    }

    // Unlink head node if it matches.
    if (head->data.ticketID == ticketID) {
        Node* toDelete = head;
        removedTicket = toDelete->data;
        head = head->next;
        if (head == nullptr) {
            tail = nullptr;
        }
        delete toDelete;
        ticketCount--;
        return true;
    }

    // Unlink middle or tail node by tracking the previous node.
    Node* prev = head;
    Node* current = head->next;
    while (current != nullptr) {
        if (current->data.ticketID == ticketID) {
            removedTicket = current->data;
            prev->next = current->next;
            if (current == tail) {
                tail = prev;
            }
            delete current;
            ticketCount--;
            return true;
        }
        prev = current;
        current = current->next;
    }

    return false;
}

int BookingManager::countTickets() const {
    return ticketCount;
}

bool BookingManager::ticketExists(int ticketID) const {
    const Node* current = head;
    while (current != nullptr) {
        if (current->data.ticketID == ticketID) {
            return true;
        }
        current = current->next;
    }
    return false;
}

int BookingManager::getHighestTicketID() const {
    int maxID = 0;
    const Node* current = head;
    while (current != nullptr) {
        if (current->data.ticketID > maxID) {
            maxID = current->data.ticketID;
        }
        current = current->next;
    }
    return maxID;
}

void BookingManager::clear() {
    // Free every dynamically allocated node in the linked list.
    Node* current = head;
    while (current != nullptr) {
        Node* nextNode = current->next;
        delete current;
        current = nextNode;
    }
    head = nullptr;
    tail = nullptr;
    ticketCount = 0;
}
