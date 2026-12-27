#include <iomanip>
#include <iostream>
#include <limits>
#include <sstream>
#include <string>

#include "BookingManager.h"
#include "CancellationManager.h"
#include "RequestManager.h"
#include "StorageManager.h"
#include "Ticket.h"

using namespace std;

namespace {

string trim(const string& text) {
    size_t start = text.find_first_not_of(" \t\r\n");
    if (start == string::npos) {
        return "";
    }
    size_t end = text.find_last_not_of(" \t\r\n");
    return text.substr(start, end - start + 1);
}

bool readTextInput(const string& prompt, string& outValue) {
    while (true) {
        cout << prompt;
        string line;
        if (!getline(cin, line)) {
            if (cin.eof()) {
                return false;
            }
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "Invalid input. Please try again.\n";
            continue;
        }

        line = trim(line);
        if (line.empty()) {
            cout << "Error: Input cannot be empty. Please try again.\n";
            continue;
        }
        if (line.find('|') != string::npos) {
            cout << "Error: Input cannot contain the '|' character.\n";
            continue;
        }

        outValue = line;
        return true;
    }
}

bool readIntInput(const string& prompt, int& outValue) {
    while (true) {
        cout << prompt;
        string line;
        if (!getline(cin, line)) {
            if (cin.eof()) {
                return false;
            }
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "Error: Invalid numeric input. Please enter an integer.\n";
            continue;
        }

        line = trim(line);
        if (line.empty()) {
            cout << "Error: Input cannot be empty. Please enter a valid number.\n";
            continue;
        }

        istringstream iss(line);
        int value = 0;
        char leftover = '\0';
        if (!(iss >> value) || (iss >> leftover)) {
            cout << "Error: Invalid numeric input. Please enter a valid integer.\n";
            continue;
        }

        outValue = value;
        return true;
    }
}

bool readPriceInput(const string& prompt, float& outPrice) {
    while (true) {
        cout << prompt;
        string line;
        if (!getline(cin, line)) {
            if (cin.eof()) {
                return false;
            }
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "Error: Invalid price. Please enter a numeric value.\n";
            continue;
        }

        line = trim(line);
        if (line.empty()) {
            cout << "Error: Price cannot be empty. Please enter a numeric value.\n";
            continue;
        }

        istringstream iss(line);
        float value = 0.0f;
        char leftover = '\0';
        if (!(iss >> value) || (iss >> leftover)) {
            cout << "Error: Invalid price. Please enter a numeric value.\n";
            continue;
        }

        if (value < 0.0f) {
            cout << "Error: Ticket price cannot be negative.\n";
            continue;
        }

        outPrice = value;
        return true;
    }
}

int computeInitialNextID(const BookingManager& bookingManager,
                         const RequestManager& requestManager,
                         const CancellationManager& cancellationManager) {
    int maxID = 100;
    int bookingMax = bookingManager.getHighestTicketID();
    int requestMax = requestManager.getHighestTicketID();
    int cancelMax = cancellationManager.getHighestTicketID();

    if (bookingMax > maxID) {
        maxID = bookingMax;
    }
    if (requestMax > maxID) {
        maxID = requestMax;
    }
    if (cancelMax > maxID) {
        maxID = cancelMax;
    }

    return maxID + 1;
}

int generateUniqueTicketID(int& nextID,
                           const BookingManager& bookingManager,
                           const RequestManager& requestManager,
                           const CancellationManager& cancellationManager) {
    while (bookingManager.ticketExists(nextID) ||
           requestManager.requestExists(nextID) ||
           cancellationManager.ticketExists(nextID)) {
        nextID++;
    }
    return nextID++;
}

void printTicketDetails(const Ticket& ticket) {
    cout << "----------------------------------------\n";
    cout << "Ticket ID     : " << ticket.ticketID << "\n";
    cout << "Spectator     : " << ticket.spectatorName << "\n";
    cout << "Match / Event : " << ticket.eventName << "\n";
    cout << "Match Date    : " << ticket.matchDate << "\n";
    cout << "Ticket Price  : " << fixed << setprecision(2)
         << ticket.ticketPrice << "\n";
    cout << "Status        : " << ticket.status << "\n";
    cout << "----------------------------------------\n";
}

void displayMainMenu() {
    cout << "\n========================================\n";
    cout << "     SPORTS GROUND TICKETING SYSTEM\n";
    cout << "========================================\n\n";
    cout << "1. Submit Booking Request\n";
    cout << "2. Process Booking Request\n";
    cout << "3. View Pending Requests\n";
    cout << "4. View Confirmed Tickets\n";
    cout << "5. Search Ticket\n";
    cout << "6. Cancel Ticket\n";
    cout << "7. View Cancelled Tickets\n";
    cout << "8. View System Statistics\n";
    cout << "9. Exit\n\n";
    cout << "========================================\n";
}

void handleSubmitBookingRequest(RequestManager& requestManager,
                                const BookingManager& bookingManager,
                                const CancellationManager& cancellationManager,
                                const StorageManager& storageManager,
                                int& nextTicketID) {
    cout << "\n--- Submit New Booking Request ---\n";

    string spectatorName;
    string eventName;
    string matchDate;
    float ticketPrice = 0.0f;

    if (!readTextInput("Enter Spectator Name: ", spectatorName) ||
        !readTextInput("Enter Match / Event Name: ", eventName) ||
        !readTextInput("Enter Match Date (e.g., DD-MM-YYYY): ", matchDate) ||
        !readPriceInput("Enter Ticket Price: ", ticketPrice)) {
        return;
    }

    int newID = generateUniqueTicketID(nextTicketID,
                                       bookingManager,
                                       requestManager,
                                       cancellationManager);

    Ticket newRequest(newID, spectatorName, eventName, matchDate, ticketPrice, "Pending");

    if (requestManager.enqueue(newRequest)) {
        storageManager.savePendingRequests(requestManager);
        cout << "\nSuccess: Booking request submitted and added to the pending queue.\n";
        printTicketDetails(newRequest);
    } else {
        cout << "\nError: Could not submit booking request due to duplicate Ticket ID.\n";
    }
}

void handleProcessBookingRequest(RequestManager& requestManager,
                                 BookingManager& bookingManager,
                                 const StorageManager& storageManager) {
    cout << "\n--- Process Next Booking Request ---\n";

    if (requestManager.isEmpty()) {
        cout << "No pending booking requests to process.\n";
        return;
    }

    Ticket nextRequest;
    requestManager.peekFront(nextRequest);

    cout << "Next Pending Request (FIFO):\n";
    printTicketDetails(nextRequest);

    int decision = 0;
    while (true) {
        cout << "1. Approve Request\n";
        cout << "2. Reject Request\n";
        if (!readIntInput("Enter your decision (1-2): ", decision)) {
            return;
        }
        if (decision == 1 || decision == 2) {
            break;
        }
        cout << "Error: Invalid choice. Please enter 1 to Approve or 2 to Reject.\n";
    }

    Ticket processedTicket;
    if (!requestManager.dequeue(processedTicket)) {
        cout << "Error: Failed to dequeue booking request.\n";
        return;
    }

    if (decision == 1) {
        processedTicket.status = "Confirmed";
        if (bookingManager.addTicket(processedTicket)) {
            storageManager.saveAll(bookingManager, requestManager);
            cout << "\nSuccess: Ticket ID " << processedTicket.ticketID
                 << " has been approved and added to confirmed tickets.\n";
        } else {
            storageManager.savePendingRequests(requestManager);
            cout << "\nError: Ticket ID " << processedTicket.ticketID
                 << " already exists in confirmed bookings.\n";
        }
    } else {
        storageManager.savePendingRequests(requestManager);
        cout << "\nNotice: Booking request for Ticket ID " << processedTicket.ticketID
             << " has been rejected and removed from the queue.\n";
    }
}

void handleSearchTicket(const BookingManager& bookingManager) {
    cout << "\n--- Search Confirmed Ticket ---\n";

    int searchID = 0;
    if (!readIntInput("Enter Ticket ID to search: ", searchID)) {
        return;
    }

    Ticket foundTicket;
    if (bookingManager.searchTicket(searchID, foundTicket)) {
        cout << "\nConfirmed Ticket Found:\n";
        printTicketDetails(foundTicket);
    } else {
        cout << "\nNot Found: No confirmed ticket exists with Ticket ID "
             << searchID << ".\n";
    }
}

void handleCancelTicket(BookingManager& bookingManager,
                        CancellationManager& cancellationManager,
                        const StorageManager& storageManager) {
    cout << "\n--- Cancel Confirmed Ticket ---\n";

    int cancelID = 0;
    if (!readIntInput("Enter Ticket ID to cancel: ", cancelID)) {
        return;
    }

    Ticket targetTicket;
    if (!bookingManager.searchTicket(cancelID, targetTicket)) {
        cout << "\nError: Ticket ID " << cancelID
             << " does not exist in confirmed bookings. Cancellation aborted.\n";
        return;
    }

    if (bookingManager.deleteTicket(cancelID)) {
        targetTicket.status = "Cancelled";
        cancellationManager.push(targetTicket);
        storageManager.saveConfirmedTickets(bookingManager);
        cout << "\nSuccess: Ticket ID " << cancelID
             << " has been cancelled and recorded in the cancellation stack.\n";
        printTicketDetails(targetTicket);
    } else {
        cout << "\nError: Unable to remove Ticket ID " << cancelID << ".\n";
    }
}

void handleViewStatistics(const BookingManager& bookingManager,
                          const RequestManager& requestManager,
                          const CancellationManager& cancellationManager) {
    int confirmedCount = bookingManager.countTickets();
    int pendingCount = requestManager.countRequests();
    int cancelledCount = cancellationManager.countCancelled();
    int totalStored = confirmedCount + pendingCount;

    cout << "\n========================================\n";
    cout << "          SYSTEM STATISTICS\n";
    cout << "========================================\n";
    cout << "Total Confirmed Tickets            : " << confirmedCount << "\n";
    cout << "Total Pending Requests             : " << pendingCount << "\n";
    cout << "Total Cancelled Tickets (Session)  : " << cancelledCount << "\n";
    cout << "Total Stored Ticket Records        : " << totalStored << "\n";
    cout << "========================================\n";
}

}

int main() {
    BookingManager bookingManager;
    RequestManager requestManager;
    CancellationManager cancellationManager;
    StorageManager storageManager("data/tickets.txt", "data/booking_requests.txt");

    storageManager.loadAll(bookingManager, requestManager);

    int nextTicketID = computeInitialNextID(bookingManager,
                                            requestManager,
                                            cancellationManager);

    cout << "Loaded " << bookingManager.countTickets() << " confirmed ticket(s) and "
         << requestManager.countRequests() << " pending request(s).\n";

    bool running = true;
    while (running) {
        displayMainMenu();

        int choice = 0;
        if (!readIntInput("Enter your choice: ", choice)) {
            storageManager.saveAll(bookingManager, requestManager);
            break;
        }

        switch (choice) {
            case 1:
                handleSubmitBookingRequest(requestManager,
                                           bookingManager,
                                           cancellationManager,
                                           storageManager,
                                           nextTicketID);
                break;
            case 2:
                handleProcessBookingRequest(requestManager,
                                            bookingManager,
                                            storageManager);
                break;
            case 3:
                requestManager.displayPendingRequests();
                break;
            case 4:
                bookingManager.displayAllTickets();
                break;
            case 5:
                handleSearchTicket(bookingManager);
                break;
            case 6:
                handleCancelTicket(bookingManager,
                                   cancellationManager,
                                   storageManager);
                break;
            case 7:
                cancellationManager.displayCancelledTickets();
                break;
            case 8:
                handleViewStatistics(bookingManager,
                                     requestManager,
                                     cancellationManager);
                break;
            case 9:
                if (storageManager.saveAll(bookingManager, requestManager)) {
                    cout << "\nAll records saved successfully. Exiting Ground Ticketing System.\n";
                } else {
                    cout << "\nWarning: Some records could not be saved. Exiting.\n";
                }
                running = false;
                break;
            default:
                cout << "\nError: Invalid menu choice. Please select an option between 1 and 9.\n";
                break;
        }
    }

    return 0;
}
