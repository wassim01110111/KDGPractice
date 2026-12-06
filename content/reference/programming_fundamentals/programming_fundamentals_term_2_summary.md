# Programming Fundamentals Java: Follow-up Exam Summary

## Table of contents

- [Programming Fundamentals Java: Follow-up Exam Summary](#programming-fundamentals-java-follow-up-exam-summary)
  - [Table of contents](#table-of-contents)
  - [1. Week 7: Arrays](#1-week-7-arrays)
    - [1.1 What an array is](#11-what-an-array-is)
    - [1.2 Creating, accessing and looping through arrays](#12-creating-accessing-and-looping-through-arrays)
    - [1.3 Arrays of objects and useful String methods](#13-arrays-of-objects-and-useful-string-methods)
    - [1.4 Two-dimensional arrays](#14-two-dimensional-arrays)
  - [2. Week 8: Inheritance and static](#2-week-8-inheritance-and-static)
    - [2.1 Superclasses and subclasses](#21-superclasses-and-subclasses)
    - [2.2 Overriding and `super`](#22-overriding-and-super)
    - [2.3 Subclass constructors](#23-subclass-constructors)
    - [2.4 `Object`, polymorphism and associations](#24-object-polymorphism-and-associations)
    - [2.5 The `static` keyword](#25-the-static-keyword)
  - [3. Week 9: Final, abstract classes, interfaces, enums and date/time](#3-week-9-final-abstract-classes-interfaces-enums-and-datetime)
    - [3.1 `final`](#31-final)
    - [3.2 Abstract classes](#32-abstract-classes)
    - [3.3 Interfaces](#33-interfaces)
    - [3.4 Enums](#34-enums)
    - [3.5 Date and time](#35-date-and-time)

---

## 1. Week 7: Arrays

### 1.1 What an array is

An **array** stores multiple values of the **same type** under one variable name.

- Its size is fixed when it is created.
- Every element has an index, starting at **0**.
- The last valid index is `length - 1`.
- An array is an object and its size is available through `.length`.

### 1.2 Creating, accessing and looping through arrays

Create an array with a chosen length:

```java
int[] numbers = new int[4];
```

Or create and initialise it in one step:

```java
int[] numbers = {3, 8, 13, 25};
```

Access or change an element with its index:

```java
int first = numbers[0];
numbers[2] = 15;
System.out.println(numbers.length);
```

An index outside `0` to `length - 1` is invalid.

**Default values after `new`:**

| Element type                                  | Default value |
| --------------------------------------------- | ------------- |
| Integral numbers (`int`, `long`, etc.)        | `0`           |
| Floating-point numbers (`float`, `double`)    | `0.0`         |
| `boolean`                                     | `false`       |
| Object/reference types (for example `String`) | `null`        |

Use a normal `for` loop when you need the index, need to change array elements, or need to skip elements:

```java
for (int i = 0; i < numbers.length; i++) {
    numbers[i] *= 2;
}
```

Use a **for-each** loop when you simply need to process every element in order:

```java
for (int number : numbers) {
    System.out.println(number);
}
```

A for-each loop does not give you the index and is not suitable when you need to replace elements by assigning to the loop variable or skip positions. To print an array quickly, use `Arrays.toString(numbers)`.

### 1.3 Arrays of objects and useful String methods

An array can store references to objects, not just primitive values:

```java
String[] words = new String[3];
```

At this point, all three elements are `null`. Creating the array does **not** create three `String` objects. Assign values or object references to its elements afterwards.

Two useful conversions from `String`:

```java
String text = "Java is fun!";
String[] words = text.split(" ");
char[] characters = text.toCharArray();
```

- `split(...)` returns a new array containing parts of the string.
- `toCharArray()` returns a new character array.
- The original `String` does not change because strings are immutable.
- A `String` itself cannot be used directly in a for-each loop; use a normal indexed loop with `charAt(i)`, or loop over `text.toCharArray()`.

### 1.4 Two-dimensional arrays

An array can contain other arrays. This is commonly used as a table or matrix:

```java
int[][] matrix = {
    {1, 2, 3},
    {4, 5, 6}
};

int value = matrix[1][2]; // second row, third column: 6
```

The first index selects the **row**; the second selects the **column**. Use `matrix.length` for the number of rows and `matrix[i].length` for the number of elements in row `i`.

Nested loops visit every element:

```java
for (int i = 0; i < matrix.length; i++) {
    for (int j = 0; j < matrix[i].length; j++) {
        System.out.println(matrix[i][j]);
    }
}
```

Rows do not have to be equal in length. An array with differently sized rows is called a **jagged array**.

---

## 2. Week 8: Inheritance and static

### 2.1 Superclasses and subclasses

**Inheritance** lets a class reuse and specialise another class.

- A **superclass** contains shared attributes and methods.
- A **subclass** inherits from it and can add its own attributes and methods.
- Use `extends` to inherit from a class.
- A subclass **is a** type of its superclass.
- Java allows a class to extend only **one** class directly (single inheritance).

```java
public class Product {
    // shared product information
}

public class Book extends Product {
    // book-specific information
}
```

A subclass can access inherited `public` and `protected` members. Package-private members are also accessible when both classes are in the same package. `private` members cannot be accessed directly by the subclass; use an accessible method such as a getter when needed.

### 2.2 Overriding and `super`

**Overriding** means a subclass supplies its own implementation of an inherited method. The method must have the same name and parameter types, and the same return type as shown in the course examples.

```java
public class Product {
    public double getVat() {
        return 0.0;
    }
}

public class Book extends Product {
    @Override
    public double getVat() {
        return 0.06;
    }
}
```

Use `@Override` so the compiler checks that the method really overrides an inherited method. Java is case-sensitive, so `getvat()` is not the same method as `getVat()`.

Use `super.methodName()` when you want to call the superclass implementation as part of the subclass method:

```java
@Override
public String toString() {
    return super.toString() + " (book)";
}
```

### 2.3 Subclass constructors

Constructors are **not inherited**, but a superclass constructor is always called when a subclass object is created.

- If you do not explicitly call a superclass constructor, Java inserts `super()` as the first constructor statement.
- This only works if the superclass has an accessible no-argument constructor.
- Otherwise, explicitly call the correct superclass constructor using `super(arguments)`.
- A `super(...)` call must be the **first statement** in the subclass constructor.

```java
public class Camera extends Product {
    public Camera(String code, double price) {
        super(code, price);
        // initialise Camera-specific data here
    }
}
```

Remember: if a superclass has only a constructor with parameters, a subclass constructor cannot rely on an automatically inserted no-argument `super()` call.

---

### 2.4 `Object`, polymorphism and associations

Every Java class ultimately inherits from **`Object`**. Important methods from this class include:

- `toString()`: returns a text representation of an object.
- `equals(Object obj)`: checks whether two objects are equal. The default implementation compares references (whether they are the same object).
- `hashCode()`: returns a hash code for the object.
- `getClass()`: identifies the object's actual class.

If you override `equals()`, you should also override `hashCode()`; the two methods work together.

Use `instanceof` to check whether an object is an instance of a class, one of its superclasses, or an interface. It returns a `boolean`:

```java
if (item instanceof Book) {
    // item refers to a Book (or compatible subtype)
}
```

**Polymorphism** means a superclass-typed reference can refer to an object of a subclass. For example, a `Product` variable can refer to a `Book` object. When an overridden instance method is called, the implementation belonging to the actual object type (`Book`) is selected at runtime.

The methods you are allowed to call are determined at compile time by the **variable's declared type**. The course notes that this runtime polymorphism does not apply to static methods or attributes.

Do not confuse these relationships:

- **Inheritance: “is a”**: a `Book` is a `Product`.
- **Aggregation: “has a”**: a `Car` has a `Battery` (one object contains or refers to another).

---

### 2.5 The `static` keyword

A normal attribute belongs to each object, so every object has its own copy. A **static attribute** belongs to the class, so all objects share one copy.

```java
public class Patient {
    private static int counter = 0;

    public Patient() {
        counter++;
    }

    public static int getCounter() {
        return counter;
    }
}
```

Access static members through the class name:

```java
Patient.getCounter();
```

A **static method** is a class method, not an object method. It can directly access the class's static attributes, but not instance attributes, because it does not belong to one particular object.

The course convention is to declare constants as `static final`, because one unchanging value can be shared by every object:

```java
private static final int MAX_BMI = 30;
```

Use `static` when something genuinely belongs to the class as a whole (for example, an object counter or a constant), not for ordinary per-object information.

---

## 3. Week 9: Final, abstract classes, interfaces, enums and date/time

### 3.1 `final`

The meaning depends on what is marked `final`:

- **Final variable:** cannot be assigned a new value after it has been set.
- **Final method:** cannot be overridden by a subclass.
- **Final class:** cannot be extended.

### 3.2 Abstract classes

An **abstract class** is an incomplete base class intended to be extended. It can contain shared attributes, implemented methods, constructors and abstract methods.

An **abstract method** declares a method signature but has no body:

```java
public abstract class Shape {
    public abstract double getArea();

    public void move() {
        // shared implementation
    }
}
```

Key rules:

- You cannot create an object directly from an abstract class.
- A subclass must implement all inherited abstract methods to be concrete.
- If it does not implement all of them, the subclass must also be declared `abstract`.
- An abstract class can have a constructor; it is called by the subclass constructor through `super(...)`.

Think of an abstract class as a partly completed template: the concrete subclass fills in the missing method implementations.

### 3.3 Interfaces

An **interface** defines a contract of behaviour: it states which methods a class must provide, without being a normal class that holds instance state.

```java
public interface Printable {
    void print();
}

public class Book implements Printable {
    @Override
    public void print() {
        System.out.println("Book");
    }
}
```

From the course slides:

- Interface methods are implicitly `public abstract`.
- Interface attributes are implicitly `public static final` (constants).
- A class uses `implements`, not `extends`, to implement an interface.
- A class can extend only one class but can implement multiple interfaces.
- An interface can extend one or more interfaces.
- A concrete implementing class must implement the required methods; otherwise it must itself be abstract.

**Abstract class vs interface:** an abstract class can contain shared state and partial implementation, but a class can have only one superclass. An interface is mainly a behaviour contract, and a class can implement several interfaces. Interfaces let otherwise unrelated classes promise the same behaviour.

The slides use `Comparable` as an example: classes such as `Student` and `Product` can each implement `compareTo(...)` in their own way, allowing sorting code such as `Arrays.sort(...)` to work with both.

An interface can also be used as a reference type. The methods available through a variable are determined by its declared type. For example, a `Printable` variable can call the methods declared by `Printable`, even when it refers to a `Book` object.

---

### 3.4 Enums

An **enum** is a custom type containing a fixed set of named constants. Use it when a value must be one of a known list of options:

```java
public enum Color {
    BLACK, WHITE, RED, GREEN, BLUE
}

Color foreground = Color.BLUE;
```

Useful enum features:

- Use `Color.BLUE` to refer to a constant.
- `name()` returns its name as text.
- `ordinal()` returns its position (starting at 0) in the enum declaration.
- `values()` returns all enum constants, so they can be used in a for-each loop.
- Enum constants are conventionally written in uppercase.
- An enum can also have attributes, a constructor and methods. Its constructor is implicitly private.

The slides advise avoiding reliance on `ordinal()` for meaningful application values: changing the declaration order would change the ordinal. Use a separate attribute when a stable number or code is needed.

---

### 3.5 Date and time

Java's date/time classes are in the `java.time` package. Create objects using `now()` or `of(...)`, not with `new`.

| Class           | Represents    | Typical creation                                      |
| --------------- | ------------- | ----------------------------------------------------- |
| `LocalDate`     | Date only     | `LocalDate.now()` or `LocalDate.of(year, month, day)` |
| `LocalTime`     | Time only     | `LocalTime.now()` or `LocalTime.of(hour, minute)`     |
| `LocalDateTime` | Date and time | `LocalDateTime.now()` or `LocalDateTime.of(...)`      |

Example:

```java
LocalDate today = LocalDate.now();
LocalDate examDay = LocalDate.of(2026, 12, 10);

boolean later = examDay.isAfter(today);
boolean leapYear = examDay.isLeapYear();
```

The classes provide comparison methods such as `isBefore()`, `isAfter()`, `isEqual()` and `compareTo()`.

For differences between dates or times:

- `Period.between(date1, date2)` is used with `LocalDate` and gives years, months and days.
- `Duration.between(time1, time2)` is used with `LocalTime` or `LocalDateTime` and gives a time amount (for example, seconds).

```java
Period period = Period.between(date1, date2);
int years = period.getYears();

Duration duration = Duration.between(time1, time2);
long seconds = duration.getSeconds();
```

To display a date in a chosen format, use `DateTimeFormatter`:

```java
DateTimeFormatter formatter =
        DateTimeFormatter.ofPattern("dd/MM/yyyy");

System.out.println(formatter.format(today));
```

Remember: `Period` is for date intervals; `Duration` is for time intervals.
