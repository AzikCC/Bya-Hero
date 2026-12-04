# Bya-Hero: A Live Bus Board at the Batangas Grand Terminal
## Project Description
Bya-Hero is a Java-based web application that gives commuters a live view of the buses currently at the Batangas Grand Terminal. A dispatcher checks in each bus when it arrives by entering its plate number, operator, and destination. The Java back-end saves each check-in as a row in a CSV file, which serves as the database. The public web page, built with HTML and CSS, shows every bus in the terminal grouped by destination (for example PITX, Buendia, and Cubao), along with its fare and status, and refreshes every minute. Each bus links to a route page that lists its stops.
## Problems being addressed
- Bus fares are not posted in one place, so passengers can be unsure what they should pay before boarding.
- There is no way to tell which buses in the terminal are still loading or about to leave. Routes differ between buses, and passengers cannot compare stops, drop-off points, or the roads used.
- Waiting times are uncertain, which is hardest on first-time commuters, students, and senior citizens.
## Project Objectives
General Objective: To develop a Java-based application that gives commuters and terminal staff a live, organized view of buses, fares, statuses, and routes at the Batangas Grand Terminal.
### Specific Objectives
- Allow dispatchers to register (check in) each arriving bus with its plate number, operator, and destination.
Display all buses at the terminal grouped by destination, with their fare and current status.
- Show bus status (arrived, loading, or departed) so passengers know which bus is about to leave.
- Provide a route page with an ordered list of stops for each bus.
- Store check-in data persistently in a CSV file.
- Apply the four OOP principles (abstraction, encapsulation, inheritance, polymorphism) in the design.
- Validate user input and handle errors without crashing
## Target Users
| Target Users | Description |
| --- | --- |
| Commuters | View the live board to find buses by destination, check fares and status, and open a route page to see the stops. |
| Dispatcher | Uses the staff check-in page to register arriving buses and update their status (arrived, loading, departed). |
## Main Features
* Live Bus Board - Lists buses by destination (ie: PITX, Cubao) which updates every check-in
* Fare Display - Shows the fare per bus
* Bus Status - Show arrived, loading, or departed along with estimated departure time and bay.
* Route Page - Shows ordered stops, the road used, and an embedded map.
* Staff area-in page - Registers a bus and fills in destination, operator, and plate number.
* Status updates - Bus station changes and removes departed bus from the board
* Admin Page - Edits fares, routes, buses, and operators
## Technologies Used
| Technology | Description |
| --- | --- |
| Front-end | HTML & CSS |
| Back-end | Java |
| Database | CSV File |
| APIs | Routes API |
## Team Members and Roles
| Member | Roles |
| --- | --- |
| Azik Carandang | Project Leader |
| Alliah Mae Mitra | System/Design Lead |
| Tristan Lei Quinto | Lead Programmer |
## OOP Concepts Demonstrated

ABSTRACTION

  * Bus is an abstract class, so only OrdinaryBus and ProvincialBus can be created. 
  It declares calculateFare() and getBusType() without a body, and each subclass must supply them.
  Interfaces hide implementation details: Repository, TemplateLoader, SessionService and all the service interfaces.

INHERITANCE

* OrdinaryBus and ProvincialBus extend Bus.
Every controller extends BaseController, which holds the shared request handling and error handling.
The admin sections extend BaseAdminSection, which holds the shared add/update/delete switch.
The CSV repositories extend CsvRepository<T>, which holds the shared read-file, change-list, write-file logic.

POLYMORPHISM

* Method overriding: calculateFare() behaves differently in each bus type. Ordinary returns the base fare, and Provincial adds a ₱50 terminal fee. BoardPage simply calls bus.calculateFare(baseFare).
Method overloading: HtmlUtil.options() exists in two forms, with and without the prettyLabels option.
Interface polymorphism: AdminController works with a list of AdminSection objects without knowing which section it is calling.

ENCAPSULATION

* Fields are private in the model classes (Bus, Fare, Operator, RouteStop, AdminAccount).
Setters validate the data. For example, Bus.setPlate() enforces a format like ABC-1234, and Fare.setBaseFare() rejects negative values.
AdminAccount never stores the plain password, only a salt and a hash.

Other concepts used:

* Interfaces and generics: Repository<T>, ReadRepository<T> and WriteRepository<T> work for any data type.
Enum with behavior: BusStatus decides its own next step with next() and canMoveTo().
Factory: BusFactory creates the right bus from a type name.
Composition and dependency injection: classes receive what they need through constructors, such as services receiving repositories as interfaces.

Custom exceptions: InvalidPlateException, DuplicateBusException and CsvStorageException give clear error types.
Collections: lists, maps and a LinkedHashMap hold buses, route stops and form data.
## Instructions for Running The Program
Requirements

- Java 11 or newer. The code uses methods such as Files.readString() that were added in Java 11.
The project's resources folder, which must contain templates/board.html, the static files (CSS and JS), and the CSV data files.
Your document says the data lives under resources/data.

Steps

1. Run run.bat file.
2. Wait for the console message: ByaHero is running at http://localhost:8080.
3. Open http://localhost:8080 in a browser.
## Sample Screenshots

<img width="1360" height="768" alt="Screenshot (20)" src="https://github.com/user-attachments/assets/5237538f-d412-4259-b75e-7d64f0f98e1e" />


<img width="1360" height="768" alt="Screenshot (22)" src="https://github.com/user-attachments/assets/52bf5dac-abb7-441d-9c14-b201dcd972ac" />


<img width="1360" height="768" alt="Screenshot (23)" src="https://github.com/user-attachments/assets/5a4e5bef-fe4b-4786-8851-0387bff3b4af" />




## Known Limitations
- CSV storage: every change rewrites the whole file, which works for a small terminal but wouldn't scale. There's no database, backup or transaction support.
- Growing history: departed buses stay in buses.csv forever, so the file grows and the repository reads all of it each time.
- Deleting a bus erases its history: CsvBusRepository.delete() removes every row for that plate.
- Admin status edits skip the rule: the admin update can set any status, such as moving a departed bus back to Arrived.
- No bay checks: two active buses can share a bay, and the code accepts any bay text (the sample data already has two buses in bay 1 and two in bay 7).
- Hard-coded frontend data:
board.js adds a fixed list of "departed" buses to the passenger board.
board.js and chatbot.js keep their own copies of operators, fares and schedules, which can disagree with the CSV files.
- Changes on the admin page don't update the chatbot.
- Tight coupling between Java and JavaScript: board.js reads class names from the HTML that BoardPage builds, so changing one can break the other.
- Full-page refresh: the board reloads the whole page every 30 seconds instead of fetching only new data.
- In-memory sessions: all users are logged out when the server restarts, and login lockout counters reset too.
- Security details for deployment: the session cookie has no Secure flag, which is fine on localhost but needed over HTTPS.
- Admin accounts: the only password rule is a minimum of 8 characters.
- Destination dropdowns: they list only destinations from fares.csv.
## Future Improvements
- Replace CSV with a database (SQLite or MySQL). The repository interfaces mean only the data classes would change.
- Keep an archive: move departed buses to a separate history table or file, with reports such as buses per day.
- Validate bays: accept only valid bay numbers and block a bay that is already in use.
- Update the board live with a small JSON endpoint, or server-sent events, instead of reloading the page.
- Use one source of truth for fares, operators and routes: have the board and chatbot load them from the server so they always match the admin page.
- Add a Provincial bus type to the demo data, or more bus types (for example, air-conditioned), using one register() line in BusFactory.
- Improve security: add a Secure flag, stronger password rules, a forced password change for the first admin, and role levels (for example, check-in staff versus full admin).
- Add automated tests: use the repository interfaces to swap in fake in-memory repositories, as the code comments suggest.
- Show departure times as real times and mark late buses.
- Tidy the frontend: put the repeated menu and clock code in one shared script.
- Add quality-of-life features: admin activity logs and passenger notifications for a chosen route.
## Project Contributors
| Member | Contribution |


ByaHero was built by a team of three:

- Azik Carandang, Project Leader
- Alliah Mitra, System/Design Lead
- Tristan Quinto, Lead Programmer
Each member helped plan, design, and develop the system.

The team is grateful for the references that shaped ByaHero. These include material on how bus terminals operate, how commuters find travel information, and why manual terminal tracking is a problem in the Philippines. We also thank the Java documentation and the OOP and SOLID design principles that guided how the system is built.

ByaHero was created to make bus terminal information easier for commuters to find and understand. It also gives terminal staff a simple, secure way to record arrivals and departures.

