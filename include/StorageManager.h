#ifndef STORAGE_MANAGER_H
#define STORAGE_MANAGER_H

#include <string>
#include "BookingManager.h"
#include "RequestManager.h"

using namespace std;

class StorageManager {
private:
    string ticketsFilePath;
    string requestsFilePath;

    bool parseTicketLine(const string& line,
                         const string& defaultStatus,
                         Ticket& outTicket) const;

    string formatTicketLine(const Ticket& ticket) const;

public:
    StorageManager(const string& ticketsPath = "data/tickets.txt",
                   const string& requestsPath = "data/booking_requests.txt");

    bool saveConfirmedTickets(const BookingManager& bookingManager) const;
    bool loadConfirmedTickets(BookingManager& bookingManager) const;
    bool savePendingRequests(const RequestManager& requestManager) const;
    bool loadPendingRequests(RequestManager& requestManager) const;
    void loadAll(BookingManager& bookingManager, RequestManager& requestManager) const;
    bool saveAll(const BookingManager& bookingManager, const RequestManager& requestManager) const;
};

#endif
