Issue 1: Add bug ticket routes / endpoints, and make sure it is correctly attached to each project post

This involves creating, likely viewing, and potentially updating/managing bug tickets, and associating them with specific projects within the system.

Function Point Calculation:

Internal Logical Files (ILFs):

1 x Average (10 points): For Bug Tickets data store. Represents the main user-identifiable group of logically related data (bug details, status, project links) managed by this feature. Assumed average complexity due to a moderate number of fields and relations.

1 x Simple (7 points): For Projects data store. Logically distinct data group referenced by the bug ticket feature primarily for linking/validation. Assumed simple as likely only project ID/name is needed for this interaction.

External Interface Files (EIFs):

0 x N/A (0 points): No external applications or data stores are mentioned as being directly read from or written to by this feature.

External Inputs (EIs):

1 x Average (4 points): For Create Bug Ticket. Represents the elementary process where a user submits data that enters the application boundary and results in the creation/update of the Bug Tickets ILF. Assumed average due to multiple input fields and interaction with ILFs.

1 x Average (4 points): For Update Bug Ticket Status/Details (Implied).  Represents the elementary process where a user submits data (e.g., new status, comment) that updates the Bug Tickets ILF. Assumed average complexity.

External Outputs (EOs):

0 x N/A (0 points): No elementary process identified that sends derived data or performs significant processing before presenting data outside the application boundary. Basic displays are EQs.

External Inquiries (EQs):

1 x Simple (3 points): For View Bug Ticket List (per project). Reason Represents a direct retrieval and presentation of data from the Bug Tickets ILF, involving simple selection/filtering (by project) and no complex processing.

1 x Simple (3 points): For View Bug Ticket Details. Represents a direct retrieval and presentation of data for a single bug ticket from the Bug Tickets ILF with no complex processing.

Total Unadjusted Function Points (UFP): 31

Issue 2: Ensure backend communication is secure and requires proper permissions

This concerns adding security checks (authentication/authorization) to backend routes.

Function Point Calculation:

Internal Logical Files (ILFs):

0 x N/A (0 points):  While security might involve user/role/permission data, this issue describes applying security checks, not managing that security data through a user-facing function. No new user-identifiable logical file is created or managed by this feature itself.

External Interface Files (EIFs):

0 x N/A (0 points):  No external data stores are involved in the act of applying security checks described.

External Inputs (EIs):

0 x N/A (0 points):  Applying security checks is typically a non-functional constraint on existing EIs, not a new elementary input process initiated by the user for this specific feature.

External Outputs (EOs):

0 x N/A (0 points):  No user-facing output function is described.

External Inquiries (EQs):

0 x N/A (0 points):  No user-facing inquiry function is described.

Total Unadjusted Function Points (UFP): 0

Overall  Standard Function Point counting methodology typically treats security enforcement as a non-functional requirement or a general system characteristic that might adjust the complexity of other functions, rather than counting it as a standalone function unless it includes user-facing management interfaces (which are not described here).

Issue 3: Add rules reporting endpoints and api for reporting rules for any post, comment, or bug report

Users need to be able to report content (posts, comments, bugs) for violating specific rules. Admins likely need to review these reports.

Function Point Calculation:

Internal Logical Files (ILFs):

1 x Average (10 points): For Content Reports.  Represents the primary logical data group managed by this feature, storing details of each report filed. Assumed average complexity due to links to users, rules, and multiple content types.

1 x Simple (7 points): For Rules.  Represents the user-identifiable list of rules that can be cited in reports, managed/referenced by the system. Assumed simple complexity.

2 x Simple (14 points): For Posts and Comments (referenced).  These are distinct logical groups of data representing the content that can be reported. They are referenced by the reporting function. Assumed simple complexity for this interaction (likely just ID lookup). (Note: Bug Tickets ILF also referenced but counted in Issue 1).

External Interface Files (EIFs):

0 x N/A (0 points):  No external applications or data stores are mentioned as being directly used by this reporting feature.

External Inputs (EIs):

1 x Average (4 points): For Submit Content Report.  Elementary process where user input (reported item, rule) enters the boundary and creates a record in the Content Reports ILF, involving validation against other ILFs. Assumed average complexity.

1 x Simple (3 points): For Manage Content Report (Implied Admin function).  Elementary process where an admin updates the status of a report in the Content Reports ILF. Assumed simple complexity.

External Outputs (EOs):

0 x N/A (0 points):  No processes identified that involve significant calculations or data derivation before sending information out.

External Inquiries (EQs):

1 x Simple (3 points): For Display Reporting Rules.  Direct retrieval and presentation of the list of rules from the Rules ILF for user selection.

1 x Simple (3 points): For View Content Reports List (Implied Admin function).  Direct retrieval and presentation of report data from the Content Reports ILF, likely with simple filtering/sorting.

1 x Average (4 points): For View Content Report Details (Implied Admin function).  Retrieves and presents data by combining information from multiple ILFs (Content Reports, Rules, and the specific reported content ILF), requiring more complex retrieval logic than a simple list.

Total Unadjusted Function Points (UFP): 48