#include "StorageManager.h"
#include <cmath>
#include <fstream>
#include <iostream>
#include <sstream>

using namespace std;

StorageManager::StorageManager(const string& ticketsPath,
                               const string& requestsPath)
    : ticketsFilePath(ticketsPath), requestsFilePath(requestsPath) {}

string StorageManager::formatTicketLine(const Ticket& ticket) const {
    ostringstream oss;
    oss << ticket.ticketID << "|"
        << ticket.spectatorName << "|"
        << ticket.eventName << "|"
        << ticket.matchDate << "|"
        << ticket.ticketPrice;
    return oss.str();
}

bool StorageManager::parseTicketLine(const string& line,
                                     const string& defaultStatus,
                                     Ticket& outTicket) const {
    if (line.empty()) {
        return false;
    }

    istringstream iss(line);
    string idStr;
    string spectatorName;
    string eventName;
    string matchDate;
    string priceStr;

    if (!getline(iss, idStr, '|') ||
        !getline(iss, spectatorName, '|') ||
        !getline(iss, eventName, '|') ||
        !getline(iss, matchDate, '|') ||
        !getline(iss, priceStr)) {
        return false;
    }

    if (!priceStr.empty() && priceStr.back() == '\r') {
        priceStr.pop_back();
    }

    if (idStr.empty() || spectatorName.empty() || eventName.empty() ||
        matchDate.empty() || priceStr.empty()) {
        return false;
    }

    try {
        size_t idParsed = 0;
        int parsedID = stoi(idStr, &idParsed);
        if (idParsed != idStr.length() || parsedID <= 0) {
            return false;
        }

        size_t priceParsed = 0;
        float parsedPrice = stof(priceStr, &priceParsed);
        if (priceParsed != priceStr.length() || !isfinite(parsedPrice) || parsedPrice < 0.0f) {
            return false;
        }

        outTicket = Ticket(parsedID, spectatorName, eventName, matchDate, parsedPrice, defaultStatus);
        return true;
    } catch (...) {
        return false;
    }
}

bool StorageManager::saveConfirmedTickets(const BookingManager& bookingManager) const {
    ofstream outFile(ticketsFilePath);
    if (!outFile.is_open()) {
        cout << "Error: Could not open '" << ticketsFilePath << "' for writing.\n";
        return false;
    }

    const BookingManager::Node* current = bookingManager.head;
    while (current != nullptr) {
        outFile << formatTicketLine(current->data) << "\n";
        current = current->next;
    }

    bool writeSuccess = outFile.good();
    outFile.close();
    return writeSuccess;
}

bool StorageManager::loadConfirmedTickets(BookingManager& bookingManager) const {
    ifstream inFile(ticketsFilePath);
    if (!inFile.is_open()) {
        return false;
    }

    string line;
    while (getline(inFile, line)) {
        if (!line.empty() && line.back() == '\r') {
            line.pop_back();
        }
        if (line.empty()) {
            continue;
        }

        Ticket ticket;
        if (parseTicketLine(line, "Confirmed", ticket)) {
            bookingManager.addTicket(ticket);
        }
    }

    inFile.close();
    return true;
}

bool StorageManager::savePendingRequests(const RequestManager& requestManager) const {
    ofstream outFile(requestsFilePath);
    if (!outFile.is_open()) {
        cout << "Error: Could not open '" << requestsFilePath << "' for writing.\n";
        return false;
    }

    const RequestManager::Node* current = requestManager.front;
    while (current != nullptr) {
        outFile << formatTicketLine(current->data) << "\n";
        current = current->next;
    }

    bool writeSuccess = outFile.good();
    outFile.close();
    return writeSuccess;
}

bool StorageManager::loadPendingRequests(RequestManager& requestManager) const {
    ifstream inFile(requestsFilePath);
    if (!inFile.is_open()) {
        return false;
    }

    string line;
    while (getline(inFile, line)) {
        if (!line.empty() && line.back() == '\r') {
            line.pop_back();
        }
        if (line.empty()) {
            continue;
        }

        Ticket ticket;
        if (parseTicketLine(line, "Pending", ticket)) {
            requestManager.enqueue(ticket);
        }
    }

    inFile.close();
    return true;
}

void StorageManager::loadAll(BookingManager& bookingManager,
                             RequestManager& requestManager) const {
    loadConfirmedTickets(bookingManager);
    loadPendingRequests(requestManager);
}

bool StorageManager::saveAll(const BookingManager& bookingManager,
                             const RequestManager& requestManager) const {
    bool ticketsSaved = saveConfirmedTickets(bookingManager);
    bool requestsSaved = savePendingRequests(requestManager);
    return ticketsSaved && requestsSaved;
}
