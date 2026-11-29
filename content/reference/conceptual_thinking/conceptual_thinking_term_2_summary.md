# Conceptual Thinking: Term 2 Summary

## Table of contents

- [Conceptual Thinking: Term 2 Summary](#conceptual-thinking-term-2-summary)
  - [Table of contents](#table-of-contents)
- [Week 7](#week-7)
  - [How to draw an SSD](#how-to-draw-an-ssd)
  - [Basic SSD example](#basic-ssd-example)
  - [Input message rules](#input-message-rules)
  - [Parameters](#parameters)
  - [Full SSD example — Register New Member](#full-ssd-example--register-new-member)
  - [System Events and System Operations](#system-events-and-system-operations)
  - [Stateful vs. Stateless](#stateful-vs-stateless)
  - [Operation Contract (OC)](#operation-contract-oc)
    - [Parts of an Operation Contract](#parts-of-an-operation-contract)
    - [Three types of postcondition](#three-types-of-postcondition)
    - [Example — OC1: `registerMember`](#example--oc1-registermember)
    - [OC rules to remember](#oc-rules-to-remember)
  - [CRUD check](#crud-check)
  - [From Contract to SD](#from-contract-to-sd)
  - [SD Notation](#sd-notation)
    - [Sync vs Async](#sync-vs-async)
    - [Combined Fragments and References in SSDs](#combined-fragments-and-references-in-ssds)

# Week 7

An **SSD** shows the interaction between an actor and the system for one use-case scenario.

The system is a **black box**: we only show what goes in and what comes out, not what happens inside.

### How to draw an SSD

1. **Actors:** Primary actor on the left, `:System` as one participant, secondary actors on the right. Put `:` before participant names. Mark an external actor with `<<actor>>`.
2. **Title:** Use the use-case name and scenario, for example `Register New Member: main success scenario`.
3. **Input messages:** One for every actor action that asks the system to do something. Use a verb from the use-case step.
4. **Parameters:** Include the data the system needs. Take it from the domain model.
5. **Return messages:** Optional. Use a noun for the returned data. Group the data the actor needs into one result; do not just return `OK`.
6. **Lifelines:** Draw a vertical dashed line below each participant (actor and system). Lifelines represent the participants over time. Read interactions from top to bottom.

**Arrows:**

- Solid line with filled arrow: input message (actor → system).
- Dashed line with open arrow: return message (system → actor).
- Read messages from top to bottom.

### Basic SSD example

```plantuml
@startuml
skinparam style strictuml
actor ":Receptionist" as R
participant ":System" as S

R -> S : registerMember(clubId, name, dateOfBirth, address, email, iban)
note right : <b>input message</b> = system event\nsolid line, filled arrow:\nwhat the actor asks the system to do
R <<-- S : memberDetails (memberId, memberNumber)
note right : <b>return message</b> (optional)\ndashed line, open arrow:\nthe data the system answers with
@enduml
```

### Input message rules

- Use the verb from the use-case step and write it as a command.
- Name the **intention**, not the technical solution.
- Keep it abstract; do not mention buttons, screens or devices.

Example: `checkIn(turnstileCode, memberNumber)` is better than `scanCard()`.

### Parameters

Parameters are the data the system needs for that message. Take them from the domain model.

The system is **stateless** in this course example: it does not remember previous interactions. Therefore, send the identifiers it needs each time.

For `Register New Member`:

- `registerMember(...)` receives `clubId` and the new member's details.
- `enrolInPlan(...)` receives `memberId`, `planId` and `startDate`.
- `confirmRegistration(...)` receives `enrolmentId`.

### Full SSD example — Register New Member

```plantuml
@startuml
skinparam style strictuml
title Register New Member: main success scenario
actor ":Receptionist" as R
participant ":System" as S
participant "<<actor>>\n:Payment Service" as P

R -> S : registerMember(clubId, name, dateOfBirth, address, email, iban)
R <<-- S : memberDetails (memberId, memberNumber)
R -> S : getAvailablePlans()
R <<-- S : membershipPlans (planId, name, currentMonthlyFee)
R -> S : enrolInPlan(memberId, planId, startDate)
R <<-- S : enrolmentDetails (enrolmentId, endDate, agreedMonthlyFee)
R -> S : confirmRegistration(enrolmentId)
S -> P : requestDirectDebit(iban, monthlyFee)
S <<-- P : mandate confirmed
R <<-- S : registrationConfirmation (welcome letter, firstDebitDate)
@enduml
```

## System Events and System Operations

- **System event:** The call/message sent to the system. It is the input arrow in the SSD.
- **System operation:** The work the system performs after receiving that call.

They have the same name and parameters. For example, the event `registerMember(...)` calls the system operation `registerMember(...)`.

## Stateful vs. Stateless

- **Stateful:** The system remembers information from earlier interactions. Its next response can depend on that information. Example: a shopping cart that still contains products when the customer checks out.
- **Stateless:** Each request is handled separately. The system does not rely on information from earlier requests. The required information must be sent again, often using IDs.

## Operation Contract (OC)

An **Operation Contract** describes:

- **Preconditions:** What must already be true before the operation.
- **Postconditions:** What has changed after the operation.

Write an OC for each system operation that changes something. Use the operations from the SSD and the classes, attributes and associations from the domain model.

### Parts of an Operation Contract

| Part             | What to write                                                       |
| ---------------- | ------------------------------------------------------------------- |
| Operation        | The input message from the SSD, with its parameters (no types yet). |
| Cross references | The use case the operation belongs to.                              |
| Preconditions    | The objects that must already exist.                                |
| Postconditions   | The changes made to the domain model.                               |

For a precondition, use this format:

`A <Class> <object> with <object>.<attributeID> = <attributeID> was present.`

### Three types of postcondition

1. **Instance created/deleted:** An object was created or deleted.
2. **Link formed/broken:** An association between objects was created or removed.
3. **Attribute changed:** An attribute received a new value.

Write postconditions in the **past tense** and describe the result, not the steps the system takes.

### Example — OC1: `registerMember`

| Part             | OC1: `registerMember`                                                                                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation        | `registerMember(clubId, name, dateOfBirth, address, email, iban)`                                                                                                                                                                                  |
| Cross references | Use case: Register New Member                                                                                                                                                                                                                      |
| Preconditions    | A `Club` c with `c.clubId = clubId` was present.                                                                                                                                                                                                   |
| Postconditions   | A `Member` m was created. <br> m was linked to the `Club` c.<br>`m.memberId` became a new, unique ID; `m.memberNumber` became a new, unique number.<br>`m.name`, `m.dateOfBirth`, `m.address`, `m.email` and `m.iban` became the parameter values. |

### OC rules to remember

- Describe the **result**, not the algorithm. Do not write steps such as “the system looks up the plan”.
- Use past tense: `was created`, `was linked`, `became`.
- When you create an object, also say what it is linked to.
- Use the exact class, association and attribute names from the domain model. If something is missing, update the domain model.
- Do not write an OC for an operation that only reads information.

## CRUD check

Use CRUD to decide whether an operation needs an OC:

| Type           | Meaning                                                                      | Operation Contract? |
| -------------- | ---------------------------------------------------------------------------- | ------------------- |
| **C - Create** | Creates a new object.                                                        | Yes                 |
| **R - Read**   | Only retrieves information.                                                  | No                  |
| **U - Update** | Changes an attribute.                                                        | Yes                 |
| **D - Delete** | Deletes an object (often archived instead, except for data privacy reasons). | Yes                 |

Read doesn't require a contract.

## From Contract to SD

**Black Box:** Give input, receive output. The internal process is unknown or hidden.

**White Box:** Give input, observe and understand the internal process, including how the output is generated.

There are two types of Sequences Diagrams:

- SSD - System Sequence Diagrams <-> Use Cases
- SD - (Design) Sequence Diagrams <-> Operation Contracts

**"Found" message:** It is the input message from the SSD that has an OC.

## SD Notation

### Sync vs Async

**1. Synchronous (→)**

- The sender sends a request and waits for the receiver to finish the operation.
- The sender cannot continue until it receives a response.
- Example: `getName()` – the controller waits for the member's name.

**2. Asynchronous (->)**

- The sender sends a request and continues without waiting for the receiver.
- The receiver processes the request independently.
- Example: `printWelcomeLetter()` – the controller continues while the printer prints the letter.

**Main difference:**

- **Synchronous = Send and Wait.**
- **Asynchronous = Send and Continue.**

```plantuml
@startuml
skinparam style strictuml
hide footbox
skinparam sequenceMessageAlign left
skinparam noteBackgroundColor #f0fff4
skinparam noteBorderColor #2f855a
participant ":RegistrationController" as RC
participant "m : Member" as M
participant ":Printer" as P
RC -> M : synchronous: getName()  (filled arrowhead, waits)
RC ->> P : asynchronous: printWelcomeLetter()  (open arrowhead)
@enduml
```

### Combined Fragments and References in SSDs

In System Sequence Diagrams (SSDs), **combined fragments** describe how interactions are repeated, selected based on conditions, or executed optionally. A `ref` frame allows us to reuse an existing sequence diagram without repeating all its messages.

**1. Combined fragments**

| **Frame**              | **Meaning**                                                                       | **FitZone example**                                                  |
| ---------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `loop [guard]`         | Repeats messages while a condition holds or for a specified number of iterations. | `[for each plan p in plans]` in `findPlan`                           |
| `alt [guard] / [else]` | Represents alternative paths, similar to `if / else`.                             | `[mandate confirmed] / [else]` in `confirmRegistration(enrolmentId)` |
| `opt [guard]`          | Executes messages only if a condition is true, similar to a single `if`.          | `[id = planId]`: only process the matching plan.                     |

**Java analogy:**

- `loop` = `for` or `while` loop.
- `alt` = `if / else` statement.
- `opt` = `if` statement.

```java
// loop
for (Plan p : plans) {
    findPlan(p);
}

// alt
if (mandateConfirmed) {
    confirmRegistration();
} else {
    rejectRegistration();
}

// opt
if (plan.getId().equals(planId)) {
    processPlan(plan);
}
```

**2. `ref` (Interaction Reference)**

- Refers to another sequence diagram instead of repeating its messages.
- Useful when an interaction is reused across multiple use cases.
- Example: referencing `Log In` when booking a group class.
- **Java analogy:** Calling a reusable method instead of duplicating its implementation.

```java
login();
```

```plantuml
@startuml
skinparam style strictuml
hide footbox
skinparam sequenceMessageAlign left

title Book Group Classes - Interaction Reference

actor ":Member" as M
participant ":System" as S

ref over M, S : Log In

M -> S : bookClass(memberId, sessionCode)
S --> M : bookingDetails(status, placesLeft)

@enduml
```

**Explanation:**

1. The member first logs in.
2. The `ref` frame references the separate `Log In` sequence diagram.
3. After logging in, the member requests to book a group class.
4. The system returns the booking details.

**3.&#x20;**`loop`**&#x20;(Loop Fragment)**

- Repeats a group of messages while a condition holds or for a specified number of iterations.
- The guard (condition) is written inside the loop frame.
- Example: booking multiple group classes.
- **Java analogy:** A `for` or `while` loop.

```java
for (ClassSession session : sessions) {
    bookClass(session);
}
```

```plantuml
@startuml
skinparam style strictuml
hide footbox
skinparam sequenceMessageAlign left

title Book Multiple Group Classes

actor ":Member" as M
participant ":System" as S

loop [for each class to book]
    M -> S : bookClass(memberId, sessionCode)
    S --> M : bookingDetails(status, placesLeft)
end

@enduml
```

**Explanation:**

1. The member selects a group class to book.
2. The `loop` frame repeats the booking interaction for each class.
3. The system processes each booking and returns the booking details.
