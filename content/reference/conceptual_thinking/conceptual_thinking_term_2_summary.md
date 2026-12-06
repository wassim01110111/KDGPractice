# Conceptual Thinking: Term 2 Summary

## Table of contents

- [Conceptual Thinking: Term 2 Summary](#conceptual-thinking-term-2-summary)
  - [Table of contents](#table-of-contents)
  - [Week 7](#week-7)
    - [1. From Analysis to Design](#1-from-analysis-to-design)
      - [Running examples](#running-examples)
    - [2. System Sequence Diagram (SSD)](#2-system-sequence-diagram-ssd)
      - [Where an SSD comes from](#where-an-ssd-comes-from)
      - [How to draw an SSD](#how-to-draw-an-ssd)
      - [Basic SSD example](#basic-ssd-example)
      - [Input message rules](#input-message-rules)
      - [Parameters](#parameters)
      - [Return messages](#return-messages)
      - [What to leave out](#what-to-leave-out)
      - [Secondary actors, `ref` and `loop`](#secondary-actors-ref-and-loop)
      - [Full SSD example: Register New Member](#full-ssd-example-register-new-member)
      - [SSD or SD?](#ssd-or-sd)
    - [3. System Events and System Operations](#3-system-events-and-system-operations)
      - [Stateful vs. Stateless](#stateful-vs-stateless)
    - [4. Operation Contract (OC)](#4-operation-contract-oc)
      - [Parts of an Operation Contract](#parts-of-an-operation-contract)
      - [Three types of postcondition](#three-types-of-postcondition)
      - [Example: OC1: `registerMember`](#example-oc1-registermember)
      - [OC rules to remember](#oc-rules-to-remember)
      - [CRUD check](#crud-check)
      - [Method: writing an operation contract](#method-writing-an-operation-contract)
      - [Example: OC2 and OC3](#example-oc2-and-oc3)
      - [Example: OC4: `checkIn` (second SSD)](#example-oc4-checkin-second-ssd)
    - [5. Recurring example: QuickBite: Place Order](#5-recurring-example-quickbite-place-order)
  - [Week 8](#week-8)
    - [6. From Operation Contract to Sequence Diagram](#6-from-operation-contract-to-sequence-diagram)
      - [Black box and white box](#black-box-and-white-box)
      - [One SD per system operation](#one-sd-per-system-operation)
      - [The controller](#the-controller)
      - [Every postcondition must appear in the SD](#every-postcondition-must-appear-in-the-sd)
      - [No memory: IDs in, objects found](#no-memory-ids-in-objects-found)
    - [7. SD Notation](#7-sd-notation)
      - [The parts of a sequence diagram](#the-parts-of-a-sequence-diagram)
      - [Message syntax](#message-syntax)
      - [Sync vs Async](#sync-vs-async)
      - [Reading an SD: `enrolInPlan`](#reading-an-sd-enrolinplan)
    - [8. Frames and Readability](#8-frames-and-readability)
    - [9. SD and Code](#9-sd-and-code)
      - [Each message is a method call](#each-message-is-a-method-call)
      - [Method: drawing the SD of one operation](#method-drawing-the-sd-of-one-operation)
      - [Common mistakes](#common-mistakes)
    - [10. Recurring example: QuickBite: SD of `placeOrder`](#10-recurring-example-quickbite-sd-of-placeorder)
  - [Week 9](#week-9)
    - [11. From Domain Model and SDs to DCD](#11-from-domain-model-and-sds-to-dcd)
      - [What the SD reveals about the domain model](#what-the-sd-reveals-about-the-domain-model)
      - [Procedure: four steps](#procedure-four-steps)
      - [Result: domain model + SD = DCD](#result-domain-model--sd--dcd)
    - [12. DCD Notation](#12-dcd-notation)
      - [Accessibility: who may use it?](#accessibility-who-may-use-it)
      - [Encapsulation](#encapsulation)
      - [Data types: a design decision](#data-types-a-design-decision)
    - [13. Associations and Navigability](#13-associations-and-navigability)
      - [Three arrow rules](#three-arrow-rules)
      - [Attribute or arrow?](#attribute-or-arrow)
    - [14. Catalogs and Collections](#14-catalogs-and-collections)
    - [15. Operations and Methods](#15-operations-and-methods)
      - [Syntax of operations](#syntax-of-operations)
      - [Special operations: `«create»`, get and set](#special-operations-create-get-and-set)
      - [System operations: ids in, objects out](#system-operations-ids-in-objects-out)
    - [16. From DCD to Java](#16-from-dcd-to-java)
    - [17. Common DCD mistakes](#17-common-dcd-mistakes)
    - [18. Recurring example: QuickBite: DCD of Place Order](#18-recurring-example-quickbite-dcd-of-place-order)
    - [19. Glossary](#19-glossary)

## Week 7

### 1. From Analysis to Design

In **term 1 (analysis)**, we described what the system must do using use cases and the domain model. In **term 2 (design)**, we decide how the system will do it. Before programming, we need to know which operations the system offers and what each operation changes.

The models build on one another:

| Model                          | Question it answers                                                              | Built from                                             | Week |
| ------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------ | ---- |
| **SSD**                        | What does the actor ask the system, and what does the system return? (black box) | Use case + domain model                                | 7    |
| **Operation Contract (OC)**    | What changes when one operation runs?                                            | SSD operations + domain model                          | 7    |
| **Sequence Diagram (SD)**      | Which objects work together to perform one operation? (white box)                | OC + domain model                                      | 8    |
| **Design Class Diagram (DCD)** | Which classes, attributes, operations and references does the code need?         | Domain model + SDs                                     | 9    |
| **Java code**                  | What is the actual program?                                                      | DCD for class and method headers; SD for method bodies | 9    |

If a later model needs something missing from an earlier one (such as a parameter, attribute or class), update the earlier model. Use the same names throughout all models.

#### Running examples

**FitZone Fitness Club — Register New Member** is the main theory example. The **Receptionist** is the primary actor and the **Payment Service** is the secondary actor.

1. The receptionist registers a customer using their name, date of birth, address, e-mail and IBAN.
2. The system assigns a member number and home club, then returns the member details.
3. The receptionist asks for the available membership plans; the system returns the plans.
4. The receptionist enrols the member in a plan from a chosen start date; the system returns the end date and monthly fee.
5. The receptionist confirms the registration. The system requests a direct debit from the payment service. After the mandate is confirmed, the system prints a welcome letter.

Alternative scenarios:

- **1a:** The e-mail address is already known. The system shows the existing member and the use case ends.
- **9a:** The payment service refuses the IBAN. The receptionist is asked for another IBAN.

The term 1 FitZone domain model is simplified for weeks 7–9 to the four classes used in these scenarios: `Club`, `Member`, `MembershipPlan` and `SubscriptionContract`. A member has one home club; a contract belongs to one member and one plan. The model is extended with:

- `Member.address`;
- the `SubscriptionStatus` values `PENDING`, `ACTIVE`, `SUSPENDED`, `EXPIRED` and `CANCELLED`;
- the identifiers `clubId`, `memberId`, `planId` and `enrolmentId`, because the system is stateless (see section 3).

A contract lasts 12 months and stores the fee agreed at the start (`agreedMonthlyFee`). A new contract starts as `PENDING`; it becomes `ACTIVE` after the bank confirms the direct debit.

**QuickBite — Place Order** is the second recurring example. It is used to practise the same ideas in weeks 7–9.

### 2. System Sequence Diagram (SSD)

An **SSD** shows the interaction between an actor and the system for one use-case scenario.

The system is a **black box**: we only show what goes in and what comes out, not what happens inside.

#### Where an SSD comes from

- **Use case description:** gives the steps between actor and system, mostly the main success scenario.
- **Domain model:** gives the data the messages carry.
- **One SSD = one scenario** (1 actor, 1 moment, 1 place). One use case can therefore give several SSDs. Usually you draw the main success scenario; a frequent or complex alternative can get its own SSD.
- **Why draw it?** It shows the big operations early, it is the input for the Operation Contracts and it helps to estimate the work.

#### How to draw an SSD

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

#### Basic SSD example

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

#### Input message rules

- Use the verb from the use-case step and write it as a command.
- Name the **intention**, not the technical solution.
- Keep it abstract; do not mention buttons, screens or devices.

Example: `checkIn(turnstileCode, memberNumber)` is better than `scanCard()`. The intention stays true when the screen changes: the same operation works with a card, a QR code or a fingerprint.

| ✘ Avoid                                               | ✔ Use                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| `clickRegisterButton()`, `scanCard()`, `submitForm()` | `registerMember(…)`, `checkIn(turnstileCode, memberNumber)` |

If a use case step has no good verb ("enters", "clicks"), fix the use case first. The SSD and the use case must tell the same story.

**Where does the SSD start?** With the first message the actor sends to the system. The trigger is only a message if it is itself an input to the system:

- FitZone: "a customer asks at the desk to become a member" is a talk between two people. The system hears nothing, so the SSD starts with `registerMember(…)`.
- QuickBite: "the customer clicks Place Order" is an input to the system, so it is the first message: `placeOrder(customerId)`.

#### Parameters

Parameters are the data the system needs for that message. Take them from the domain model.

The system is **stateless** in this course example: it does not remember previous interactions. Therefore, send the identifiers it needs each time.

For `Register New Member`:

- `registerMember(...)` receives `clubId` and the new member's details.
- `enrolInPlan(...)` receives `memberId`, `planId` and `startDate`.
- `confirmRegistration(...)` receives `enrolmentId`.

More rules:

- A parameter is always something the **actor already has**: an id from an earlier answer (`memberId`) or a business key they know or scan (`memberNumber`).
- Each answer returns the ids the next operation needs: `memberId` in `memberDetails`, `planId` in `membershipPlans`, `enrolmentId` in `enrolmentDetails`.
- A parameter that is not in the domain model means something is **missing** there. Add it. An id you need is an attribute you add.

#### Return messages

- Each answer is **one object** that groups the data the actor needs: `memberDetails`, `membershipPlans`, `enrolmentDetails`. If the actor later needs one more field, the SSD does not change.
- This also holds for a single value (`ticketPrice (amount)`) and for a list (`membershipPlans (planId, name, currentMonthlyFee)`).
- Only the answer of a **secondary actor** keeps a short label (`mandate confirmed`), because that other system decides what it sends.
- An internal step ("the system gives the member a new number") is not a message. Only its result shows up in the return message.

#### What to leave out

- Internal steps: calculating, saving, checking.
- User-interface details: buttons, screens, clicks.
- Alternative scenarios: give them their own SSD, or draw a short one with a frame in the same diagram (section 8).

#### Secondary actors, `ref` and `loop`

- A secondary actor (term 1: supporting actor) is drawn on the right as `<<actor>>`. The system sends it a message and gets a return message, e.g. `requestDirectDebit(iban, monthlyFee)` and `mandate confirmed`.
- Another use case run inside the scenario (included, e.g. `Log In`, or extending) becomes a `ref` frame with its own SSD.
- A repeated part becomes a `loop` frame with a guard. See section 8.

#### Full SSD example: Register New Member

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

#### SSD or SD?

|                 | SSD (week 7)                          | SD (week 8)                                    |
| --------------- | ------------------------------------- | ---------------------------------------------- |
| Question        | **What** does the actor ask?          | **How** does the system do it?                 |
| Lifelines       | Actor and `:System` (one black box)   | Instances of classes: `m : Member`, `c : Club` |
| Activation bars | No                                    | Yes: the object is busy                        |
| Standard UML?   | No, but it uses the sequence notation | Yes, an interaction diagram                    |
| Link            | The SSD input message ...             | ... becomes the incoming message of the SD     |

The SSD is a distillation of a sequence diagram: the whole system behaves like one big class.

### 3. System Events and System Operations

- **System event:** the input message sent to the system. It is the solid input arrow in the SSD.
- **System operation:** the work the system performs in response to that message.

They have the same name and parameters. For example, the event `registerMember(...)` calls the system operation `registerMember(...)`, just as a message in object-oriented programming calls a method with the same name. Together, the operations from all SSDs describe what the system offers.

```java
class DeskScreen {                    // actor side
  void onRegisterClicked() {
    system.registerMember(clubId, …); // EVENT: the call
  }
}
class FitZoneSystem {                 // black box
  void registerMember(String clubId, …) {
    // OPERATION: the work performed (week 8 shows which objects do it)
  }
}
```

The SSD shows the events. The OC describes the effect of each operation. Parameters are not typed yet; types are added when designing the classes and code.

#### Stateful vs. Stateless

- **Stateful:** the system remembers information from earlier interactions, so a later response can depend on it. Example: a shopping cart still contains products when the customer checks out.
- **Stateless:** each request is handled separately. The system does not rely on remembered interaction data, so each request must include the information it needs, often as IDs.

### 4. Operation Contract (OC)

An **Operation Contract (OC)** describes what one system operation changes:

- **Preconditions:** what must already be true before the operation.
- **Postconditions:** what is different afterwards.

Write an OC for every system operation that changes the domain model. Use the operation from the SSD and the classes, attributes and associations from the domain model.

The SSD shows the interaction from the actor's point of view. The OC defines the result the system must achieve. The SD in week 8 will show how the objects achieve that result. An OC describes **what changes**, not how the system performs the work.

Two things not to mix up:

- `SubscriptionContract` is a **class** of the domain model; an operation contract describes what one operation changes.
- OCs are numbered per system, not per SSD. The slides call them CO1, CO2, …; here they are OC1, OC2, ….

#### Parts of an Operation Contract

| Part             | What to write                                                       |
| ---------------- | ------------------------------------------------------------------- |
| Operation        | The input message from the SSD, with its parameters (no types yet). |
| Cross references | The use case the operation belongs to.                              |
| Preconditions    | The objects that must already exist.                                |
| Postconditions   | The changes made to the domain model.                               |

Use this format for a precondition:

`A <Class> <object> with <object>.<attributeID> = <attributeID> was present.`

A precondition names an existing object that the operation needs. Its ID normally comes from the operation's parameters. Leave the preconditions empty only when the operation does not use an existing object.

Do not confuse OC pre- and postconditions with use-case pre- and postconditions: use-case conditions describe the process; OC conditions describe the objects in the domain model.

#### Three types of postcondition

There are three kinds of postcondition:

1. **Instance created/deleted:** an object was created or deleted.
2. **Link formed/broken:** a relationship between objects was created or removed.
3. **Attribute changed:** an attribute received a new value.

Write postconditions in the **past tense**. Describe the result, not the steps or algorithm used to achieve it.

#### Example: OC1: `registerMember`

| Part             | OC1: `registerMember`                                                                                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation        | `registerMember(clubId, name, dateOfBirth, address, email, iban)`                                                                                                                                                                                  |
| Cross references | Use case: Register New Member                                                                                                                                                                                                                      |
| Preconditions    | A `Club` c with `c.clubId = clubId` was present.                                                                                                                                                                                                   |
| Postconditions   | A `Member` m was created. <br> m was linked to the `Club` c.<br>`m.memberId` became a new, unique ID; `m.memberNumber` became a new, unique number.<br>`m.name`, `m.dateOfBirth`, `m.address`, `m.email` and `m.iban` became the parameter values. |

#### OC rules to remember

- Describe the **result**, not the algorithm. Do not write steps such as “the system looks up the plan”. A postcondition is a photo of the domain model afterwards.
- Use past tense: `was created`, `was linked`, `became`. Not “creates” or “will link”.
- When you create an object, also say what it is linked to. “A `SubscriptionContract` sc was created” alone is incomplete: whose contract, for which plan?
- Use the exact class, association and attribute names from the domain model (`SubscriptionContract`, not `Subscription`; `Member`, not `Client`). If something is missing, update the domain model: the OC is correct, the model is incomplete.
- Write only what **this** operation changes. What another operation changes belongs in that operation's OC.
- A derived attribute (`/totalPrice`) is never a postcondition: it follows from other attributes.
- Do not write an OC for an operation that only reads information. “The group classes were shown” is not a change of the domain model; it is the return message.

#### CRUD check

Use CRUD to decide whether an operation needs an OC:

| Type           | Meaning                                                                      | Operation Contract? |
| -------------- | ---------------------------------------------------------------------------- | ------------------- |
| **C - Create** | Creates a new object.                                                        | Yes                 |
| **R - Read**   | Only retrieves information.                                                  | No                  |
| **U - Update** | Changes an attribute.                                                        | Yes                 |
| **D - Delete** | Deletes an object (often archived instead, except for data privacy reasons). | Yes                 |

Read doesn't require a contract. A read-only operation stays in the SSD; it just gets no OC.

Applied to Register New Member:

| System operation                           | CRUD | OC?      |
| ------------------------------------------ | ---- | -------- |
| `registerMember(…)`                        | C    | Yes, OC1 |
| `getAvailablePlans()`                      | R    | No       |
| `enrolInPlan(memberId, planId, startDate)` | C    | Yes, OC2 |
| `confirmRegistration(enrolmentId)`         | U    | Yes, OC3 |

`requestDirectDebit(…)` goes to the payment service: it is an operation of that system, not of ours, so it gets no OC. Its answer (mandate confirmed) is what lets OC3 set the contract to `ACTIVE`.

#### Method: writing an operation contract

1. Take the system operations from the SSD.
2. Keep the ones that change something (CRUD check).
3. For each: fill in operation, cross references and preconditions.
4. Write the postconditions per kind (instances, links, attributes).
5. Check against the domain model: every class, association and attribute you use must be there; if not, update the domain model.

**Tip:** draw an object diagram before the operation, apply the operation, and write every difference as a postcondition. For Register New Member:

- **Before:** the `Club` c of the desk and the `MembershipPlan` p exist.
- **After OC1:** a `Member` m exists, linked to c.
- **After OC2:** a `SubscriptionContract` sc exists, linked to m and p, `PENDING`.
- **After OC3:** only one attribute changed: `sc.status` is `ACTIVE`.

#### Example: OC2 and OC3

| Part             | OC2: `enrolInPlan(memberId, planId, startDate)`                                                                                                                                                                                                                                                     | OC3: `confirmRegistration(enrolmentId)`                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Cross references | Use case: Register New Member                                                                                                                                                                                                                                                                       | Use case: Register New Member                                                |
| Preconditions    | A `Member` m with `m.memberId = memberId` was present. A `MembershipPlan` p with `p.planId = planId` was present.                                                                                                                                                                                   | A `SubscriptionContract` sc with `sc.enrolmentId = enrolmentId` was present. |
| Postconditions   | A `SubscriptionContract` sc was created.<br>sc was linked to m and to p.<br>`sc.enrolmentId` became a new, unique ID.<br>`sc.startDate` became `startDate`; `sc.endDate` became `startDate` plus 12 months.<br>`sc.agreedMonthlyFee` became `p.currentMonthlyFee`.<br>`sc.status` became `PENDING`. | `sc.status` became `ACTIVE` (the payment service confirmed the mandate).     |

If the payment service refuses the IBAN (alternative 9a), the contract stays `PENDING`.

#### Example: OC4: `checkIn` (second SSD)

Use case Check In at a Turnstile: one input message, `checkIn(turnstileCode, memberNumber)` (C), and no return message (opening the turnstile is not data).

- **Preconditions:** A `Turnstile` t with this `turnstileCode` and a `Member` m with this `memberNumber` were present. Both identifiers are parameters because the system is stateless.
- **Postconditions:** A `CheckInSession` cis was created and linked to m and t; `cis.date` and `cis.checkInTime` became the current date and time.
- `memberNumber` is a business key (the number on the card); `memberId` is the generated id. Both identify a `Member`.
- `checkOutTime` stays empty: the check-out is a separate operation with its own OC (an update).

### 5. Recurring example: QuickBite: Place Order

Steps: use case description → SSD → CRUD check → operation contracts.

| System operation (input message)          | Returns                                  | CRUD | OC? |
| ----------------------------------------- | ---------------------------------------- | ---- | --- |
| `placeOrder(customerId)`                  | `orderDetails (orderId, total, address)` | C    | Yes |
| `selectDeliveryAddress(orderId, address)` | `deliveryTimes`                          | U    | Yes |
| `confirmOrder(orderId)`                   | `orderConfirmation`                      | U    | Yes |

- `placeOrder` is the first message because the click on _Place Order_ is itself an input. The login is a precondition of the use case, so `customerId` is a parameter.
- The system is stateless: `placeOrder` creates the `Order` and returns its `orderId`; every later message carries it.
- The included use case **Pay Online** is a `ref` frame. A `ref` frame names a use case, so it keeps the use-case naming (verb + noun), not the camelCase of a message.
- `sendOrderPrintout` goes from the system to the restaurant employee (secondary actor). It is not a system operation, so it gets no OC.

| Part             | OC: `placeOrder(customerId)`                                                                                                                                                                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cross references | Use case: Place Order                                                                                                                                                                                                                                                                                                                                        |
| Preconditions    | A `Customer` c with `c.customerId = customerId` was present.                                                                                                                                                                                                                                                                                                 |
| Postconditions   | An `Order` o was created.<br>o was linked to c and to the `Restaurant` r of the cart.<br>`o.orderId` became a new, unique ID; `o.orderDateTime` became the current date and time; `o.status` became `PENDING`.<br>For every cart line an `OrderItem` oi was created, linked to o and to its `MenuItem`; `oi.quantity` and `oi.unitPriceAtPurchase` were set. |

- The OC reveals what the term 1 model lacks: `orderId`, `customerId`, `deliveryAddress` on `Order` and the status value `PENDING`. Add them to the domain model.
- The order is created at the start, so an unfinished order exists and can be resumed. `confirmOrder` sets the status to `PLACED`.

## Week 8

### 6. From Operation Contract to Sequence Diagram

#### Black box and white box

- **Black box:** the system is treated as one unit. We show its inputs and outputs, but not its internal work.
- **White box:** we show the objects inside the system and how they work together.

The two sequence-diagram types have different purposes:

- **SSD:** describes the actor's interaction with the system; it is based on use cases.
- **SD:** describes how objects inside the system perform one system operation; it is based on an OC.

The **found message** is the input message from the SSD that has an OC. In the SD, it arrives at the first object inside the system. You can draw the actor or leave it out.

#### One SD per system operation

The design process is:

`Use case → SSD → Operation Contracts → SDs`

| SSD input message                          | Operation Contract                                                         | SD                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `registerMember(…)`                        | OC1: a `Member` is created and linked to the `Club`                        | Controller, `Club`, `Member`                                              |
| `getAvailablePlans()`                      | No OC: this operation only reads information                               | Still needs an SD to collect and return the plans                         |
| `enrolInPlan(memberId, planId, startDate)` | OC2: a `SubscriptionContract` is created and linked to the member and plan | Look up the objects by ID, then create the contract                       |
| `confirmRegistration(enrolmentId)`         | OC3: `sc.status` becomes `ACTIVE`                                          | Look up the contract, contact the payment service, then update its status |

Draw **one SD per system operation**, not one large SD for the whole use case. Each diagram focuses on one operation and its OC. A read-only operation still needs an SD, even though it does not need an OC.

#### The controller

- In the SSD, the whole system is one lifeline: `:System`. In an SD, the incoming system operation goes to a **controller**, for example `:RegistrationController`.
- There is normally one controller per use case. It is a **design class**, so it does not appear in the domain model.
- Only the controller receives the system operation. The actor never sends messages directly to inner objects.
- The controller delegates work to other objects instead of doing everything itself. For example, the `Club` creates a `Member` because the club records its members.

#### Every postcondition must appear in the SD

Use the OC as a checklist. Every postcondition must be represented by one or more messages in the SD.

| OC statement             | What to show in the SD                                                           |
| ------------------------ | -------------------------------------------------------------------------------- |
| A `Member` m was created | `«create»(…)` to `m : Member`                                                    |
| m was linked to c        | Pass `this` or c in the create message so the new object can store the reference |
| `m.name` became `name`   | Pass the value in the create message or call `setName(…)`                        |
| A plan p already existed | Look it up, for example `p = findPlan(planId)`                                   |

A postcondition with no corresponding message means the SD or OC is incomplete. Preconditions identify objects that already exist, so the SD must **find** them rather than create them.

#### No memory: IDs in, objects found

The system is stateless, so the controller does not remember the member or contract from an earlier operation. Each operation receives the IDs it needs:

- `registerMember` returns `memberId`.
- `enrolInPlan` receives `memberId` and `planId`, then returns `enrolmentId`.
- `confirmRegistration` receives `enrolmentId`.
- `registerMember` also receives `clubId` to identify the club.

Each OC precondition becomes a **look-up**, such as `m = findMember(memberId)`.

- **Only have an ID?** Use a **catalog** to find the object. For example, `:ClubCatalog`, `:MemberCatalog` or `:PlanCatalog`. A catalog is a design class that knows all objects of one class and can find one by its ID. It uses a list in memory and may later use a database.
- **Already have the object?** Follow an association. In QuickBite, for example, a `MenuItem` can be found through its `Restaurant`.

Do not create an object that already exists. The `MembershipPlan`, `Club` and `MenuItem` are looked up. The OC says they are used or linked to, not created. The object that records a new object is the one that creates it; for example, the `Club` creates a `Member`.

### 7. SD Notation

#### The parts of a sequence diagram

| Part               | Notation                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| **Message**        | An arrow between two lifelines (solid line, filled arrowhead): `return = message(parameter, …)`, e.g. `m = addMember(name, …)`. |
| **Activation bar** | The object is busy, from the arrival of the message (the event) until its response.                                             |
| **Create**         | `«create»(…)` ends at the box of the new object; its lifeline starts there. The parameters form the links (`this`).             |
| **Destroy**        | `«destroy»`: the lifeline ends with an X. Rare: we keep history (a cancelled contract gets the status `CANCELLED`).             |
| **Return**         | Dashed line, open arrow. Optional: we only draw the answer to the actor.                                                        |

#### Message syntax

Form: `return = message(parameter, …)`. The return part is optional.

| In the SD                            | What it is                                         |
| ------------------------------------ | -------------------------------------------------- |
| `p = findPlan(planId)`               | Message with a return value and a parameter        |
| `setStatus(ACTIVE)`                  | Message without return value; a value as parameter |
| `fee = getCurrentMonthlyFee()`       | Message with return value, no parameter            |
| `«create»(this, p, startDate, fee)`  | Create; `this` = the sender, so the link is formed |
| `nextMemberNumber()` from `c` to `c` | Self message                                       |

- A return value belongs **in the message** (`x = message()`). Do not draw a dashed return arrow after every call; keep only the one from the controller to the actor.
- A message becomes an **operation** of the receiving class (week 9). Check that the sender really knows its receiver.
- Guillemets `«create»` are typed `<<create>>` in PlantUML.

#### Sync vs Async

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

Synchronous is the default. An asynchronous message cannot return a value; use it only for fire-and-forget messages such as printing or sending a notification.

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

#### Reading an SD: `enrolInPlan`

```plantuml
@startuml
skinparam style strictuml
hide footbox
skinparam sequenceMessageAlign left

participant ":RegistrationController" as RC
participant ":MemberCatalog" as MC
participant ":PlanCatalog" as PC
participant "m : Member" as M
participant "p : MembershipPlan" as P
participant "sc : SubscriptionContract" as SC

[-> RC : enrolInPlan(memberId, planId, startDate)
activate RC
RC -> MC : m = findMember(memberId)
RC -> PC : p = findPlan(planId)
RC -> M : sc = enrol(p, startDate)
activate M
M -> P : fee = getCurrentMonthlyFee()
create SC
M -> SC : <<create>>(this, p, startDate, fee)
M -> SC : setStatus(PENDING)
deactivate M
[<-- RC : sc
deactivate RC
@enduml
```

1. `enrolInPlan(…)` arrives at the controller (a found message).
2. The controller finds the member and the plan by their ids (the OC2 preconditions).
3. It asks the member to enrol: `sc = enrol(p, startDate)`. The member does its own work: it asks the plan for the current fee, creates the contract linked to itself (`this`) and to p, and sets it to `PENDING` (the OC2 postconditions).
4. The operation returns `sc`.

Week 8 first showed the controller collecting the enrolment details itself. From week 9 the operation just returns the object and the screen reads the data with getters. That way the controller does not depend on every class whose data is shown.

### 8. Frames and Readability

**Combined fragments** describe how interactions are repeated, selected based on conditions, or executed optionally. They work in SSDs and in SDs. A `ref` frame allows us to reuse an existing sequence diagram without repeating all its messages.

**1. Combined fragments**

| **Frame**              | **Meaning**                                                                       | **FitZone example**                                                  |
| ---------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `loop [guard]`         | Repeats messages while a condition holds or for a specified number of iterations. | `[for each plan p in plans]` in `findPlan`                           |
| `alt [guard] / [else]` | Represents alternative paths, similar to `if / else`.                             | `[mandate confirmed] / [else]` in `confirmRegistration(enrolmentId)` |
| `opt [guard]`          | Executes messages only if a condition is true, similar to a single `if`.          | `[id = planId]`: only process the matching plan.                     |

**Java equivalent:** `loop` corresponds to `for` or `while`; `alt` corresponds to `if / else`; `opt` corresponds to a single `if`.

- `findPlan` inside the `PlanCatalog`: a `loop` over all plans with an `opt` for the plan whose id matches.
- `confirmRegistration`: the contract becomes `ACTIVE` only if the payment service confirms the mandate. The `[else]` part is alternative scenario 9a: the contract stays `PENDING`.

**Guard rules**

- A guard uses only data the object knows: its attributes, the parameters, earlier answers.
- The last part of an `alt` is `[else]`; a guard that only negates the first adds nothing.
- Alternative scenarios of the use case (e.g. 9a: mandate declined) become `alt` parts, in an SD and in an SSD.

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

**Read the diagram:** the `ref` frame stands for the separate `Log In` interaction. After that interaction, the member books a class and receives the booking details.

**3. `loop`(Loop Fragment)**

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

**Read the diagram:** the `loop` frame repeats the booking request and response for each class the member wants to book.

**4. `alt` in an SSD**

Alternative 1a of Register New Member (the e-mail address is already known) can be drawn in the same SSD: after `registerMember(…)`, an `alt [e-mail address already known]` frame returns the existing `memberDetails` and the use case ends; the `[else]` part continues with `getAvailablePlans()`. An `opt` frame is an `alt` with one branch.

**5. Keep it small**

- Draw one SD per system operation; sequence diagrams grow fast.
- Use `ref` to point to another SD (e.g. SD `findPlan`) instead of drawing it again.
- Show interaction, not every line of logic. An activity diagram fits long algorithms better.
- Arrange lifelines left to right in the order they are used.
- A long or frequent alternative gets its own SSD instead of a frame.

### 9. SD and Code

#### Each message is a method call

The activation bar on `c : Club` is the method `addMember(…)`. The incoming message is the **method**; every arrow leaving it is a **call** inside that method (the self message `nextMemberNumber()` is a call, the create message is `new Member(…, this)`).

- Reading back: an incoming message is a method of that class, an outgoing message is a call from that method.
- Not everything in the code is in the diagram: adding the member to the club's list is a data-structure detail. This is why an SD is the design of the code.

#### Method: drawing the SD of one operation

Use the workflow in section 6: start with the controller, turn preconditions into look-ups, and turn postconditions into create/link/set messages. Finish by checking that every postcondition is shown and every sender knows its receiver.

#### Common mistakes

| ✘ Mistake                                       | ✔ Fix                                                       |
| ----------------------------------------------- | ----------------------------------------------------------- |
| The actor sends messages to inner objects       | Only the controller receives the system operation           |
| A postcondition without a message               | Tick every postcondition of the OC                          |
| Creating what already exists (`MembershipPlan`) | Find it with a look-up                                      |
| Return arrows everywhere                        | `x = message()` is enough; a return arrow only to the actor |
| One giant SD for a whole use case               | One SD per system operation                                 |

### 10. Recurring example: QuickBite: SD of `placeOrder`

The SD that realises OC `placeOrder(customerId)`:

1. `placeOrder(customerId)` arrives at `:OrderController`, which finds the `Customer` in a `:CustomerCatalog` (it only has the id).
2. The customer holds the cart, so it creates the `Order`: `«create»(this, r)` links customer and restaurant, sets the new `orderId` and time, then `setStatus(PENDING)`.
3. A `loop` over the cart lines finds each `MenuItem` through the restaurant (an association, so no catalog) and asks the order to add the item; the order copies the base price into the new `OrderItem`.
4. Tick every postcondition and return the order.

- The OC revealed what the term 1 model lacks (`orderId`, `customerId`, status `PENDING`): list these as _domain model changes_, with the new design classes `OrderController` and `CustomerCatalog`.
- `selectDeliveryAddress` and `confirmOrder` get short SDs: find the order by its `orderId`, set one attribute. Payment (`ref Pay Online`) and the printout are not part of the SD of `placeOrder`.

## Week 9

### 11. From Domain Model and SDs to DCD

In week 8, each system operation had its own SD. The **Design Class Diagram (DCD)** brings those diagrams together into one view of the software structure. It shows the classes, typed attributes, operations and arrows (references) the code needs.

The DCD uses two sources:

- The **domain model** provides the classes, attributes, associations, multiplicities and IDs.
- The **SDs** provide the behaviour: every message received by an object becomes an operation of its class.

The domain model alone is not enough. It does not show operations, controllers, catalogs or navigability. A domain class that is not used by any SD does not need to appear in the DCD.

|              | Domain model (term 1)                       | DCD (week 9)                                                       |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------ |
| Stage        | Analysis                                    | Design                                                             |
| Classes      | Domain concepts                             | Software objects, plus **design classes** (controller, catalogs)   |
| Attributes   | Names only                                  | Plus type and accessibility (`- memberId : int`)                   |
| Operations   | None                                        | From the SDs, with typed parameters, return type and accessibility |
| Associations | All relevant relationships, no navigability | Plus **navigability**: arrows with role names show who knows whom  |

**A DCD is the domain model plus types, operations and arrows.**

#### What the SD reveals about the domain model

Read the SD of `enrolInPlan` backwards:

- **Classes** = the participants m, p and sc. The controller and the catalogs are design classes, not in the model.
- **Associations** = the links the SD makes: `«create»(this, p, …)` links sc to m and p.
- **Attributes** = the stored parameters: `startDate`, and the fee that becomes `agreedMonthlyFee`.
- An SD that needs something the model lacks means **change the model** (as with the ids in week 7).

#### Procedure: four steps

| Step                  | What to do                                                                                                                                              | `enrolInPlan` example                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **1. Types**          | Start from the domain model classes the SD uses. Give every attribute accessibility and a type, ids too.                                                | `- memberId : int`, `- startDate : LocalDate`, `- agreedMonthlyFee : Decimal`                                                   |
| **2. Design classes** | Add every SD participant that is not in the domain model: the controller, the catalogs, external systems. The actor is not a class.                     | `RegistrationController`, `MemberCatalog`, `PlanCatalog`                                                                        |
| **3. Operations**     | Every message an object receives becomes an operation of its class. Every class gets a constructor. A system operation takes ids and returns an object. | `findMember(memberId : int) : Member`, `enrolInPlan(…) : SubscriptionContract`, `setStatus(status : SubscriptionStatus) : void` |
| **4. Navigability**   | Add one arrow with a role name for every link an OC creates. A second direction only if an SD sends a message over it (rules in section 13).            | Controller → catalogs, catalogs → all objects, contract → member and plan                                                       |

Follow this order. Work out navigability last, because the SDs show which objects need to know one another. When several SDs belong to the same use case, combine their classes and operations into one DCD. A system operation without an SD (such as `getAvailablePlans`) still gets an operation signature on the controller, including its return type.

Step 3 in detail for `enrolInPlan`:

- `enrol(p, startDate)` becomes `Member.enrol(p : MembershipPlan, startDate : LocalDate) : SubscriptionContract`.
- `«create»(this, p, startDate, fee)` becomes the constructor `«create» SubscriptionContract(m : Member, p : MembershipPlan, startDate : LocalDate, fee : Decimal)`. The `enrolmentId` is assigned inside the constructor, so it is not a parameter.
- The screen reads the enrolment details from the returned contract, so the getters `getEnrolmentId()`, `getEndDate()` and `getAgreedMonthlyFee()` belong in the DCD too. The catalogs compare ids with `getMemberId()` and `getPlanId()`.

#### Result: domain model + SD = DCD

```plantuml
@startuml
hide circle
skinparam style strictuml
skinparam classAttributeIconSize 0

class RegistrationController {
  + «create» RegistrationController(mc : MemberCatalog, pc : PlanCatalog)
  + enrolInPlan(memberId : int, planId : int, startDate : LocalDate) : SubscriptionContract
}

class MemberCatalog {
  + «create» MemberCatalog()
  + findMember(memberId : int) : Member
}

class PlanCatalog {
  + «create» PlanCatalog()
  + findPlan(planId : int) : MembershipPlan
}

class Member {
  - memberId : int
  - memberNumber : String
  - name : String
  + «create» Member(memberNumber : String, name : String, …)
  + enrol(p : MembershipPlan, startDate : LocalDate) : SubscriptionContract
  + getMemberId() : int
}

class MembershipPlan {
  - planId : int
  - name : String
  - currentMonthlyFee : Decimal
  + «create» MembershipPlan(name : String, currentMonthlyFee : Decimal)
  + getPlanId() : int
  + getCurrentMonthlyFee() : Decimal
}

class SubscriptionContract {
  - enrolmentId : int
  - startDate : LocalDate
  - endDate : LocalDate
  - agreedMonthlyFee : Decimal
  - status : SubscriptionStatus
  + «create» SubscriptionContract(m : Member, p : MembershipPlan, startDate : LocalDate, fee : Decimal)
  + setStatus(status : SubscriptionStatus) : void
  + getEnrolmentId() : int
  + getEndDate() : LocalDate
  + getAgreedMonthlyFee() : Decimal
}

RegistrationController --> "- memberCatalog" MemberCatalog
RegistrationController --> "- planCatalog" PlanCatalog
MemberCatalog --> "- members 0..*" Member
PlanCatalog --> "- plans 0..*" MembershipPlan
SubscriptionContract --> "- member" Member
SubscriptionContract --> "- plan" MembershipPlan
@enduml
```

The enumeration `SubscriptionStatus` is a **type** of the `status` attribute: no arrow to it. Every message in the SD goes over an arrow, or to an object the sender received as a parameter, got back as a return value, or just created.

### 12. DCD Notation

#### Accessibility: who may use it?

| Symbol | Name      | Who may use it                                      | Java         |
| ------ | --------- | --------------------------------------------------- | ------------ |
| `+`    | public    | Every class                                         | `public`     |
| `#`    | protected | The same package, and subclasses in another package | `protected`  |
| `~`    | package   | Classes in the same package                         | (no keyword) |
| `-`    | private   | Only the class itself                               | `private`    |

Many books assume private attributes and public operations when you write no symbol, but in Java no keyword means package. **Rule in this course: always write the accessibility:** attributes `-`; operations `+`, or `-` for a helper only the class itself calls.

UML calls this _visibility_. In this course "visibility" is the week 10 term for how one object can reach another.

#### Encapsulation

**Encapsulation:** hide the data, offer the operations.

✘ **Public attribute:** if `Member` has `public String dateOfBirth` and its type changes to `LocalDate`, every class that reads the field directly (e.g. a report calculating the age) must change too: a **wave of changes**.

✔ **Private attribute:** other classes ask (`m.getAge()`), they do not read. Only `Member` changes.

- In the DCD: attributes `-`, the operations other classes need `+`.
- A public getter and setter for every attribute exposes the fields again. Offer the operations others really need, ideally a real question such as `getAge()`.
- A **derived attribute** (slash in the domain model) gets no field but an operation that calculates it.

#### Data types: a design decision

| Kind             | Java                                                           | FitZone example                                      |
| ---------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| Primitive        | `int`, `boolean`                                               | `- memberId : int`                                   |
| Amount of money  | `BigDecimal` (UML: `Decimal`)                                  | `- currentMonthlyFee : Decimal`                      |
| Object types     | `String`, `LocalDate`, `LocalTime`, `LocalDateTime`, `List<T>` | `- memberNumber : String`, `- startDate : LocalDate` |
| Your own classes | `Member`, `MembershipPlan`                                     | The arrows: `- member`                               |
| Enumerations     | `SubscriptionStatus`                                           | `- status : SubscriptionStatus`                      |

- Ids are `int`. Codes you never calculate with (member number, phone number) are `String`.
- **Money is `Decimal` / `BigDecimal`, never `double`.** Binary floating point gives `0.70 * 3 = 2.0999999999999996`, so cents go missing. `BigDecimal` is immutable and compared with `compareTo`, not `equals`.
- Use `LocalDate`, not `java.util.Date`: `LocalDate` is immutable, so `plusDays` creates a new object.

### 13. Associations and Navigability

**The arrow says who knows whom.** In code a reference points one way only: the class at the tail has a **field** of the type at the head. The field is named after the **role name** at the head. So the arrow _is_ the field; do not write it again as an attribute.

#### Three arrow rules

1. Every link an OC creates gets **one arrow**, in the direction the SDs use. Usually it points from the object that receives the other one as a `«create»` parameter.
2. Add a **second direction** only if an SD sends a message that way. The sender has to store the receiver, and every arrow is something you must keep up to date.
3. If a class only holds an object briefly (a parameter, a look-up result, a returned or just-created object), draw **no arrow**. Week 10 shows these as dashed dependencies.

Applied to Register New Member:

- The controller stores its two catalogs and nothing else: no current member, no current contract (stateless).
- A catalog stores all objects of its class (`- members 0..*`).
- The contract receives m and p at `«create»` and stores them: arrows from `SubscriptionContract` with role names `member` and `plan`. The arrow follows who stores the reference, not the reading direction of the association name ("subscribed during" reads from `Member` to the contract).
- No arrow from `Member` to its contracts (the member creates the contract in `enrol`, sends it `setStatus` and hands it back) and none from `Member` to `MembershipPlan` (p is only a parameter of `enrol`).
- **Does the `Club` need an arrow to its members?** Not yet. The link from OC1 is already stored on the other side: the member keeps its home club (`this` in `«create»`), so there is an arrow `Member → Club` with role name `homeClub`. No SD sends the club a message about its members, and the `MemberCatalog` already finds them. The club only gets an arrow if a use case needs it (for example _Show the members of a club_).

Creating an object is not a reason for an arrow: the club creates the member and the member creates the contract, but both only hand the new object back.

#### Attribute or arrow?

| The class stores…                               | Draw it as                                                  | In Java                         |
| ----------------------------------------------- | ----------------------------------------------------------- | ------------------------------- |
| A value: text, number, amount, date, enum value | An attribute in the box: `- startDate : LocalDate`          | `private LocalDate startDate;`  |
| One object of a class in the DCD                | An arrow with a role name: `- plan`                         | `private MembershipPlan plan;`  |
| Many objects of a class in the DCD              | An arrow with `0..*`: `- members 0..*` (in `MemberCatalog`) | `private List<Member> members;` |

**Never both the arrow and the attribute: the arrow is the attribute.** A two-way arrow (arrowhead and role name at both ends) means two fields that code must keep in step, so draw it only when an SD needs both directions.

Aggregation and composition were term 1 (week 5); interfaces and inheritance come in week 10.

### 14. Catalogs and Collections

|                | Catalog (`MemberCatalog`)                     | List (QuickBite: the items of one `Order`) |
| -------------- | --------------------------------------------- | ------------------------------------------ |
| What?          | All objects of a class                        | A subset, linked to one object             |
| You start from | Only an id                                    | An object you already hold                 |
| Where?         | A list inside the catalog, later the database | In memory, inside the object               |
| Example        | `findMember(memberId)`                        | `getTotal()` adds up the items of an order |

Only add a list when an SD goes through it. No SD asks a FitZone club for its members, so the `Club` has no list of members.

**A catalog is a class, held by the controller**

- It is a plain class. Its `find…` operation contains a loop (like `findPlan` in week 8).
- It stands for _all_ objects of its class. So a member the club creates is automatically "in" the `MemberCatalog`; you do not draw an add message. In code, the catalog is filled when a member is registered.
- The controller holds the catalogs. They are passed in when the system starts, so the controller keeps no conversation state.
- **Domain classes never call a catalog.** They follow their own associations.
- Other books call a catalog a _repository_.
- FitZone catalogs: `ClubCatalog` (`registerMember`), `MemberCatalog` and `PlanCatalog` (`enrolInPlan`), `ContractCatalog` (`confirmRegistration`).
- An **external system** (a secondary actor such as the payment service) is also a plain class held by the controller. It has the operation the SD sends to it: `requestDirectDebit(iban : String, agreedMonthlyFee : Decimal) : boolean`.

**A list on an SD**

- ✘ Do not give a list its own lifeline, and do not let the controller store it (`foundPlans`, `selectedPlan`). That is conversation state.
- ✔ Make the list a **return value**: `getAvailablePlans()` returns `List<MembershipPlan>`. The next operation, `enrolInPlan`, receives the chosen `planId`, and the catalog finds the plan again. The screen remembers the chosen plan as an id.

### 15. Operations and Methods

| Operation                                    | Method                            |
| -------------------------------------------- | --------------------------------- |
| Called on an object                          | Executed by an object             |
| The interface: name, parameters, return type | The implementation: the Java code |
| Black box, modelled in the DCD               | White box, programmed             |

One operation can have several methods in different classes (polymorphism, week 10).

#### Syntax of operations

`accessibility name(parameter list) : returnType {property text}`

- `name` is camelCase, a verb.
- Parameters are `name : Type`, separated by commas.
- No return value: `void` (or leave it out).
- Property text is extra information, e.g. `{exception IOException}`.
- In UML the type comes **after** the name (`memberId : int`), in Java before it (`int memberId`).

#### Special operations: `«create»`, get and set

- **Constructor:** `+ «create» SubscriptionContract(m : Member, …)`. It has the keyword, the class name and no return type. **Course rule:** write a constructor for every class (catalogs too: `+ «create» MemberCatalog()`). Ids are assigned inside the constructor, so they are not parameters.
- **Get and set:** private attributes need operations so other classes can read or change them, but not one per attribute. **Course rule:** write only the getters and setters that an SD or the screen uses. An id never gets a setter.

#### System operations: ids in, objects out

- Parameters: the ids of the SSD, typed (`enrolInPlan(memberId : int, planId : int, …)`).
- Return type: the **domain object** the answer is about (`: Member`, `: SubscriptionContract`, `: List<MembershipPlan>`), never `void` or the text `"OK"`. The screen reads the data (for example `memberDetails`) with the getters of that object.
- A **search** takes the **business key** the actor knows, not an internal id: `findMemberByNumber(memberNumber : String) : Member`. The id comes back inside the returned object.
- Nothing found: `null` for one object, an empty list for a list.

### 16. From DCD to Java

The DCD gives the classes, fields and method headers. The SD gives the method bodies. The OC gives details the DCD does not show (for example, a contract runs 12 months).

| DCD                       | Java                                                         |
| ------------------------- | ------------------------------------------------------------ |
| `- startDate : LocalDate` | `private LocalDate startDate;`                               |
| `«enumeration»`           | `enum`                                                       |
| `Decimal`                 | `BigDecimal` (`new BigDecimal("39.99")`, `add`, `compareTo`) |
| Arrow with role name      | A field named after the role name                            |
| `0..*` at the arrow end   | A `List`, created empty                                      |
| `«create»`                | A constructor: class name, no return type                    |
| Operation                 | A method header                                              |
| Activation bar in the SD  | The body of that method                                      |

**Step 1: the DCD** (the part of the DCD from section 11 that the code below is written from; `…` marks members left out here):

```plantuml
@startuml
hide circle
skinparam style strictuml
skinparam classAttributeIconSize 0

class Member {
  - memberId : int
  …
  + enrol(p : MembershipPlan, startDate : LocalDate) : SubscriptionContract
  + getMemberId() : int
}

class MembershipPlan {
  - currentMonthlyFee : Decimal
  …
  + getCurrentMonthlyFee() : Decimal
}

class SubscriptionContract {
  - enrolmentId : int
  - startDate : LocalDate
  - endDate : LocalDate
  - agreedMonthlyFee : Decimal
  - status : SubscriptionStatus
  + «create» SubscriptionContract(m : Member, p : MembershipPlan, startDate : LocalDate, fee : Decimal)
  + setStatus(status : SubscriptionStatus) : void
}

class MemberCatalog {
  + «create» MemberCatalog()
  + findMember(memberId : int) : Member
}

SubscriptionContract --> "- member" Member
SubscriptionContract --> "- plan" MembershipPlan
MemberCatalog --> "- members 0..*" Member
@enduml
```

**Step 2: the SD** that gives the body of `enrol` (the activation bar on `m : Member` is the method):

```plantuml
@startuml
skinparam style strictuml
hide footbox
skinparam sequenceMessageAlign left

participant ":RegistrationController" as RC
participant "m : Member" as M
participant "p : MembershipPlan" as P
participant "sc : SubscriptionContract" as SC

RC -> M : sc = enrol(p, startDate)
activate M
M -> P : fee = getCurrentMonthlyFee()
create SC
M -> SC : <<create>>(this, p, startDate, fee)
M -> SC : setStatus(PENDING)
deactivate M
@enduml
```

**Step 3: the Java code.** Read it next to the two diagrams:

- Each attribute in the DCD is a `private` field. The two arrows from `SubscriptionContract` are the fields `member` and `plan`; the arrow from `MemberCatalog` is the list `members`.
- `«create»` is the constructor. `enrol` has the same messages as the SD, in the same order. `Member` has no field for the contract or the plan, because there is no arrow.

```java
public class SubscriptionContract {
    private int enrolmentId;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal agreedMonthlyFee;
    private SubscriptionStatus status;
    private Member member;                 // arrow → field
    private MembershipPlan plan;           // arrow → field

    public SubscriptionContract(Member m, MembershipPlan p,    // «create»
            LocalDate startDate, BigDecimal fee) {
        this.member = m;                   // OC2: links, dates and fee are set here
        this.plan = p;
        this.startDate = startDate;
        this.endDate = startDate.plusMonths(12);   // 12 months: from the OC
        this.agreedMonthlyFee = fee;
        // a new, unique enrolmentId
    }
}

public class Member {
    public SubscriptionContract enrol(MembershipPlan p, LocalDate startDate) {
        BigDecimal fee = p.getCurrentMonthlyFee();                  // p: a parameter, no arrow
        SubscriptionContract sc =
            new SubscriptionContract(this, p, startDate, fee);      // «create»
        sc.setStatus(SubscriptionStatus.PENDING);
        return sc;                                                  // handed back: no field
    }
}

public class MemberCatalog {
    private List<Member> members = new ArrayList<>();               // 0..* → List

    public Member findMember(int memberId) {
        for (Member m : members) {
            if (m.getMemberId() == memberId) { return m; }
        }
        return null;                                                // none found
    }
}
```

- `enrol` sends exactly the messages of the SD, in the same order. The member does not keep the contract: `sc` is a local variable, so there is no field and no arrow from `Member`. The link from OC2 is stored on the contract's side.
- The SD shows one message, `m = findMember(memberId)`. The loop is the body of `findMember`; it is not in the controller.
- The DCD, the SD and the code must agree. If the SD changes (for example, the controller creates the contract), the DCD and the code change too.

### 17. Common DCD mistakes

- A DCD that is only the domain model with types: no operations, design classes or arrows.
- Missing accessibility or type (ids too); Java order in a UML signature (`+ findMember(int memberId)`).
- Both an attribute `- plan : MembershipPlan` and an arrow to `MembershipPlan`.
- No catalogs, or a controller with conversation state (`currentMember`, `foundPlans`) or that collects the screen's data itself.
- A system operation that returns `void` or `"OK"`, or takes an object instead of an id.
- Arrows for temporary objects, or two-way arrows no SD needs.
- Public attributes, a getter and setter for every attribute, a setter for an id.
- Java code that does not match the DCD.

### 18. Recurring example: QuickBite: DCD of Place Order

Input: the three SDs of `placeOrder(customerId)`, `selectDeliveryAddress(orderId, address)` and `confirmOrder(orderId)`. Each system operation returns the `Order`, and the screen reads what it shows from that order. The four steps:

1. **Types:** every attribute gets `-` and a type, ids included (`orderId`, `customerId`, `itemId`). Prices and fees (`basePrice`, `deliveryFee`, `unitPriceAtPurchase`) are `Decimal`. **Domain model change:** add `Cart` and `CartLine`. A customer has at most one cart, the cart orders from one restaurant and contains lines, and a line stores an `itemId` and a quantity.
2. **Design classes:** `OrderController`, `CustomerCatalog`, `OrderCatalog` and the external system `RestaurantPrinter` (`confirmOrder` calls `sendOrderPrintout(o : Order)`).
3. **Operations:** the system operations take ids and return the `Order`. The getters the screen calls are operations of `Order` and `Customer`: `getOrderId()`, `getTotal()`, `getCustomer()`, `getAddress()`, `getPreparationTime() : int` (minutes) and `getDeliveryTime() : LocalTime` (calculated, not stored). The loop of `placeOrder` reads the cart: `getRestaurant()`, `getLines()`. No `getSubtotal()`: no SD sends it. Every class gets a constructor; ids are assigned inside it (`MenuItem(name, basePrice)` has no `itemId` parameter).
4. **Navigability** (the message behind each arrow):
   - controller → its catalogs and the printer (`findCustomer`, `findOrder`, `sendOrderPrintout`; no current order);
   - each catalog → all objects of its class (the loop inside `find…`);
   - customer → cart (`getRestaurant()`, `getLines()`); cart → restaurant and lines;
   - order → customer and restaurant (received at `«create»(this, r)`) and → its items (OC: oi linked to o; `getTotal()` adds them up);
   - `OrderItem` → `MenuItem` (received at `«create»`); restaurant → its menu (`findMenuItem`).

- All arrows are one-way: no SD sends a message from a customer or restaurant to its orders.
- `CartLine` has no arrow to `MenuItem`: it stores only the `itemId`, and the restaurant finds the `MenuItem` by that id. `OrderItem` does store its `MenuItem` on purpose: the cart stores what the customer picked, the order stores the item it sold, with the price copied at that moment.
- No arrow where a class only holds an object for a moment (the customer and order the controller found, the `MenuItem` the order receives as a parameter of `addItem`). Week 10 draws those as dashed dependencies.
- Check the DCD against the SDs: every message is an operation, and every message to another object follows an arrow.

### 19. Glossary

Use this section to check the meaning of key term 2 vocabulary.

| Term                              | Meaning                                                                                                              |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Accessibility**                 | Who may use an attribute or operation: `+` public, `-` private, `#` protected, `~` package.                          |
| **Activation bar**                | The part of a lifeline where an object is handling a message.                                                        |
| **Alt frame**                     | A combined fragment for alternative paths (if/else), each with a guard.                                              |
| **Asynchronous message**          | A message the sender does not wait for; it cannot return a value.                                                    |
| **Black box**                     | The system viewed as one unit: only its inputs and outputs are shown.                                                |
| **Business key**                  | A value the actor knows and can search with, such as a member number, rather than an internal ID.                    |
| **Catalog**                       | A design class that finds an object of a class using its ID. The controller holds the catalog.                       |
| **Constructor (`«create»`)**      | The operation that creates an object. It uses the class name and has no return type.                                 |
| **Controller**                    | The first object inside the system; it receives system operations and delegates the work.                            |
| **CRUD**                          | Create, Read, Update, Delete. It helps decide which operations need an OC.                                           |
| **Decimal**                       | The DCD type for money; use `BigDecimal` in Java, not `double`.                                                      |
| **Design class**                  | A software class not in the domain model, such as a controller, catalog or external system.                          |
| **DCD**                           | The domain model adapted for software design, with types, accessibility, operations and navigability.                |
| **Encapsulation**                 | Keeping attributes private and providing only the operations other classes need.                                     |
| **External system**               | A system outside the one being designed, represented as an actor in the use case and a class in the SD/DCD.          |
| **Getter / setter**               | An operation that reads (`getX()`) or changes (`setX(…)`) an attribute. Add only the ones needed.                    |
| **Identifier (ID)**               | An attribute that uniquely identifies an object; system operations pass it so the object can be found.               |
| **Look-up**                       | A message that finds an existing object, such as `m = findMember(memberId)`.                                         |
| **Navigability**                  | An arrow showing that the object at the tail stores a reference to the object at the head.                           |
| **Operation**                     | The interface of a class: its name, parameters and return type. It is shown in the DCD.                              |
| **Operation Contract (OC)**       | The preconditions and postconditions that describe what one system operation changes.                                |
| **Read-only operation**           | An operation that only retrieves information. It needs an SSD and SD, but no OC.                                     |
| **Ref frame**                     | A frame that refers to another interaction or sequence diagram.                                                      |
| **Secondary actor**               | A supporting person or external system; shown to the right as `<<actor>>`.                                           |
| **Sequence Diagram (SD)**         | A white-box view of the objects and messages used to perform one system operation.                                   |
| **Stateful / stateless**          | A stateful system remembers earlier requests; a stateless system does not, so each request carries the IDs it needs. |
| **System event**                  | The input message sent to the system in an SSD.                                                                      |
| **System operation**              | The system's work in response to an event. In the SD it arrives at the controller.                                   |
| **System Sequence Diagram (SSD)** | A black-box view of the actor's interaction with the system for one scenario.                                        |
| **White box**                     | The system shown with its internal objects and interactions visible.                                                 |
