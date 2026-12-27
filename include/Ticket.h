#ifndef TICKET_H
#define TICKET_H

#include <string>

using namespace std;

struct Ticket {
    int ticketID;
    string spectatorName;
    string eventName;
    string matchDate;
    float ticketPrice;
    string status;

    Ticket()
        : ticketID(0),
          spectatorName(""),
          eventName(""),
          matchDate(""),
          ticketPrice(0.0f),
          status("Pending") {}

    Ticket(int id,
           const string& spectator,
           const string& event,
           const string& date,
           float price,
           const string& ticketStatus = "Pending")
        : ticketID(id),
          spectatorName(spectator),
          eventName(event),
          matchDate(date),
          ticketPrice(price),
          status(ticketStatus) {}
};

#endif
