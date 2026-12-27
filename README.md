# Sports Ground Ticketing Management System

A terminal-based **Sports Ground Ticketing Management System** developed in C++17 as a Data Structures and Algorithms (DSA) semester project. The application manages pending spectator booking requests, confirmed match/event tickets, and session cancellations without using external libraries or STL containers.

---

## Technologies Used

- **Language:** C++ (C++17 standard)
- **Interface:** Console / Terminal
- **Storage:** Plain text files (`.txt`) using standard file streams (`fstream`)
- **Compiler:** GCC / MinGW (`g++`)
- **IDEs:** Visual Studio Code, Code::Blocks

---

## DSA Concepts Implemented

All core data structures are manually implemented using pointers, dynamic memory allocation, and destructors inside their respective business-logic manager classes:

1. **Singly Linked List (`BookingManager`)**
   - Stores confirmed tickets sequentially.
   - Supports tail insertion, linear search by Ticket ID, deletion (head, middle, and tail nodes), counting, and traversal display.
2. **Queue — FIFO (`RequestManager`)**
   - Stores pending spectator booking requests using linked nodes with `front` and `rear` pointers.
   - Enforces First-In, First-Out (FIFO) processing (`enqueue`, `dequeue`, `peekFront`, `isEmpty`, `countRequests`).
3. **Stack — LIFO (`CancellationManager`)**
   - Tracks tickets cancelled during the active session using linked nodes with a `top` pointer.
   - Enforces Last-In, First-Out (LIFO) ordering (`push`, `pop`, `peek`, `isEmpty`, `countCancelled`), displaying the most recently cancelled ticket first.

---

## Folder Architecture

```text
GroundTicketingSystem/
│
├── include/
│   ├── Ticket.h
│   ├── BookingManager.h
│   ├── RequestManager.h
│   ├── CancellationManager.h
│   └── StorageManager.h
│
├── src/
│   ├── main.cpp
│   ├── BookingManager.cpp
│   ├── RequestManager.cpp
│   ├── CancellationManager.cpp
│   └── StorageManager.cpp
│
├── data/
│   ├── tickets.txt
│   └── booking_requests.txt
│
└── README.md
```

---

## Main Features

1. **Submit Booking Request:** Collects spectator name, match/event name, match date, and ticket price, generates a unique Ticket ID automatically, and adds the request to the pending Queue.
2. **Process Booking Request:** Inspects the oldest pending request (FIFO) and lets the admin approve (move to confirmed Linked List) or reject (discard from Queue).
3. **View Pending Requests:** Displays all pending requests waiting in the Queue.
4. **View Confirmed Tickets:** Displays all confirmed tickets in a formatted table.
5. **Search Ticket:** Searches confirmed bookings by Ticket ID.
6. **Cancel Ticket:** Verifies the ticket exists, removes it from confirmed bookings, and pushes it onto the cancellation Stack.
7. **View Cancelled Tickets:** Displays session cancellations in LIFO order (most recently cancelled first).
8. **View System Statistics:** Shows counts of confirmed tickets, pending requests, session cancellations, and total stored records.
9. **Exit:** Saves persistent records cleanly before closing.

---

## Compilation Instructions

Run the following command from the project root directory:

```bash
g++ -std=c++17 -Iinclude src/main.cpp src/BookingManager.cpp src/RequestManager.cpp src/CancellationManager.cpp src/StorageManager.cpp -o GroundTicketingSystem
```

---

## Execution Instructions

Run the compiled executable from the project root directory so relative paths to `data/` resolve properly:

- **Windows:**
  ```powershell
  .\GroundTicketingSystem.exe
  ```
- **Linux / macOS:**
  ```bash
  ./GroundTicketingSystem
  ```

---

## File Handling Explanation

`StorageManager` manages two delimiter-separated (`|`) text files inside `data/`:

- `data/tickets.txt` — stores confirmed tickets.
- `data/booking_requests.txt` — stores pending booking requests.

Each line represents one ticket record in the format:

```text
ticketID|spectatorName|eventName|matchDate|ticketPrice
```

Example:

```text
101|Ali Khan|Lahore vs Karachi|25-12-2026|2500
```

- On startup, both files are loaded into memory (missing or empty files are handled safely).
- The next generated Ticket ID is derived from the highest existing ID across saved records so IDs remain unique across restarts.
- Files are updated whenever requests are processed, tickets are cancelled, or the user exits the program.
- Cancelled tickets are kept in the in-memory Stack for the active session only.
