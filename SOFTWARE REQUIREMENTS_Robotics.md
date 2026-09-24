# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## Smart Scholarship Eligibility Assistant

**Project Type:** AI + RAG + RPA Based Scholarship Assistance System
**Course:** MSE-1: Robotic Agentic Automation (RAA)
**Session:** 2025-26 (Even)
**Department:** Department of Computer Applications
**Technology Domain:** Artificial Intelligence, Retrieval-Augmented Generation, Rule-Based Decision Support, Robotic Process Automation

---

# 1. Introduction

## 1.1 Purpose

The **Smart Scholarship Eligibility Assistant** is an intelligent software system designed to help students identify scholarships for which they may be eligible based on their academic, demographic, financial, and educational information.

The system combines:

* Artificial Intelligence
* Retrieval-Augmented Generation (RAG)
* Large Language Models (LLMs)
* Rule-based eligibility evaluation
* Vector search using Qdrant
* Relational database management using PostgreSQL
* Robotic Process Automation using UiPath

The system will retrieve relevant scholarship information, evaluate eligibility criteria, explain the results, and prepare application-related data for further automation.

The primary objective is to reduce the manual effort involved in searching and comparing scholarship schemes and to demonstrate how AI and RPA can automate repetitive scholarship-related activities.

---

# 2. Problem Statement

Students often have difficulty finding suitable scholarship schemes because scholarship information is distributed across different websites, PDF guidelines, government documents, institutional notices, and other sources.

Different scholarships may have different requirements related to:

* Academic percentage
* Family income
* Category
* State or domicile
* Course or education level
* Gender
* Disability status
* Age
* Institution type
* Required documents
* Application deadlines

Students generally have to manually search these requirements and compare them with their personal information.

Additionally, after identifying a suitable scholarship, students may need to repeatedly enter the same information into application forms.

This creates opportunities for:

* Manual errors
* Time consumption
* Missed scholarship opportunities
* Confusion regarding eligibility
* Repetitive data entry

The proposed system addresses these problems by combining AI-based information retrieval, deterministic eligibility rules, and RPA automation.

---

# 3. Objectives

The major objectives of the system are:

1. To collect and maintain student academic and demographic information.
2. To maintain a structured database of scholarship schemes and eligibility rules.
3. To retrieve relevant scholarship information using RAG.
4. To use Qdrant for semantic/vector-based retrieval of scholarship documents.
5. To evaluate scholarship eligibility using a rule-based engine.
6. To provide clear explanations for eligibility and non-eligibility.
7. To allow students to search scholarships using natural-language queries.
8. To provide scholarship information along with its source document.
9. To identify missing information or documents required for an application.
10. To prepare application data automatically.
11. To demonstrate UiPath-based RPA for repetitive application-related tasks.
12. To provide an architecture that can be extended into a complete scholarship assistance platform.

---

# 4. Scope of the System

The system will provide the following major capabilities:

### Student Side

* Student registration and login
* Student profile management
* Academic information management
* Financial information management
* Category and demographic information
* Scholarship search
* AI-based scholarship assistant
* Eligibility checking
* Eligibility explanation
* Required document identification
* Scholarship deadline information
* Application preparation
* Eligibility report generation

### AI/RAG Side

* Scholarship document ingestion
* PDF text extraction
* Document chunking
* Embedding generation
* Vector storage in Qdrant
* Semantic retrieval
* Context-aware LLM responses
* Source/reference identification

### RPA Side

* Reading student/application data
* Preparing application information
* Excel-based data processing
* Automated form filling on a simulated scholarship portal
* Document-related automation
* Application draft generation

### Admin Side

* Scholarship management
* Eligibility rule management
* Scholarship document management
* Student management
* Application monitoring
* System activity/audit monitoring

---

# 5. System Users

The system will primarily have the following users.

## 5.1 Student

The student can:

* Create an account
* Maintain a profile
* Enter academic information
* Enter family income information
* Search scholarships
* Ask scholarship-related questions
* Check eligibility
* View eligibility explanations
* View required documents
* Generate application data
* Track prepared applications

## 5.2 Administrator

The administrator can:

* Add scholarships
* Update scholarship information
* Define eligibility rules
* Upload scholarship guidelines
* Manage scholarship documents
* Manage students
* Monitor applications
* View system activity

## 5.3 RPA/Automation Agent

The RPA component acts as an automation worker that performs repetitive tasks such as:

* Reading application data
* Preparing Excel records
* Opening the application portal
* Filling application forms
* Uploading available documents
* Saving application drafts
* Generating automation reports

---

# 6. Proposed Technology Stack

## 6.1 Frontend

**React.js + Vite**

Additional technologies:

* React Router
* Material UI
* Axios
* JavaScript
* Optional Tailwind CSS

### Reason

React provides a component-based architecture and is suitable for building an interactive student dashboard, scholarship search interface, eligibility results, and admin panel.

---

## 6.2 Main Backend

**Spring Boot**

Technologies:

* Spring Boot
* Spring Web
* Spring Data JPA
* Spring Security
* JWT
* Hibernate
* Bean Validation

### Responsibilities

Spring Boot will manage:

* REST APIs
* Authentication
* Authorization
* Student management
* Scholarship management
* Eligibility workflow
* Application management
* Database communication
* Admin operations
* Communication with the AI service
* Communication with RPA workflows

---

# 7. AI/RAG Service

A separate Python-based service will be used for AI and RAG-related operations.

### Technology

* Python
* FastAPI
* Qdrant Client
* Sentence Transformers
* PyMuPDF
* LLM API
* Pydantic

### Responsibilities

The AI service will handle:

* PDF processing
* Text extraction
* Text chunking
* Embedding generation
* Vector search
* RAG pipeline
* LLM interaction
* Natural-language scholarship queries
* Context generation

The use of a separate AI service keeps the Spring Boot application focused on core business logic while allowing the AI component to use Python's AI ecosystem.

---

# 8. Database Technology

## 8.1 PostgreSQL

PostgreSQL will be the primary relational database.

It will store structured application data such as:

* Users
* Students
* Academic records
* Scholarships
* Eligibility rules
* Applications
* Documents metadata
* Application status
* Audit logs

Example entities:

```text
User
StudentProfile
Education
Scholarship
EligibilityRule
ScholarshipDocument
Application
ApplicationDocument
AuditLog
```

---

# 9. Vector Database

## Qdrant

Qdrant will be used as the vector database for the RAG system.

It will store:

* Document embeddings
* Scholarship guideline chunks
* Document metadata
* Source information
* Page references
* Scholarship identifiers

Example metadata:

```text
Scholarship: Post Matric Scholarship
Source: scholarship_guidelines.pdf
Page: 4
Category: OBC
State: Uttar Pradesh
```

Qdrant will allow the system to perform semantic similarity searches instead of relying only on keyword matching.

---

# 10. Optional Redis

Redis will be considered an **optional component** and will not be mandatory for the initial MSE-1 prototype.

It may later be used for:

* API response caching
* Frequently accessed scholarship data
* Temporary eligibility results
* Session-related data
* Rate limiting
* Performance optimization

Architecture:

```text
Spring Boot
     |
     +---- PostgreSQL
     |
     +---- Redis (Optional)
     |
     +---- Python AI Service
```

Redis will only be introduced if there is a practical requirement for caching or performance improvement.

---

# 11. RPA Technology

## UiPath

UiPath will be used for robotic process automation.

The RPA workflow may perform:

1. Read student information.
2. Read eligibility results.
3. Read application data.
4. Open the simulated scholarship application portal.
5. Enter student information.
6. Select appropriate scholarship.
7. Fill application fields.
8. Upload available documents.
9. Save the application as a draft.
10. Generate an automation completion report.

For the academic prototype, a simulated scholarship portal will be used instead of automatically submitting applications to a real government portal.

---

# 12. Development and Testing Tools

| Purpose          | Technology              |
| ---------------- | ----------------------- |
| IDE              | IntelliJ IDEA / VS Code |
| API Testing      | Postman                 |
| Version Control  | Git                     |
| Repository       | GitHub                  |
| Containerization | Docker                  |
| Database         | PostgreSQL              |
| Vector Database  | Qdrant                  |
| RPA              | UiPath                  |
| Frontend         | React + Vite            |
| Backend          | Spring Boot             |
| AI Service       | Python + FastAPI        |

---

# 13. Functional Requirements

## FR-01: User Registration

The system shall allow students to create an account using basic information such as:

* Name
* Email
* Password
* Mobile number

Passwords shall be stored securely using password hashing.

---

## FR-02: User Authentication

The system shall authenticate registered users.

JWT-based authentication will be used for API authorization.

The system shall support role-based access.

Example roles:

```text
STUDENT
ADMIN
```

---

## FR-03: Student Profile

The system shall allow students to maintain their profile.

The profile may include:

```text
Name
Date of Birth
Gender
Category
State
Domicile
Disability Status
Annual Family Income
```

---

# 14. Academic Information Requirements

The system shall allow students to provide:

```text
Course
Education Level
University/College
Year/Semester
10th Percentage
12th Percentage
Graduation Percentage
Current CGPA
```

The information will be used by the eligibility engine.

---

# 15. Scholarship Management

Administrators shall be able to create and update scholarship schemes.

A scholarship record may contain:

```text
Scholarship Name
Description
Provider
State
Education Level
Application Start Date
Application Deadline
Maximum Income
Minimum Percentage
Eligible Categories
Eligible Courses
Gender Requirement
Disability Requirement
Required Documents
Official Source
Status
```

---

# 16. Scholarship Knowledge Base

The administrator shall be able to upload scholarship guideline documents.

Supported document types may include:

```text
PDF
TXT
DOCX
```

The system shall process the uploaded documents.

Processing flow:

```text
Document
   ↓
Text Extraction
   ↓
Text Cleaning
   ↓
Chunking
   ↓
Embedding Generation
   ↓
Qdrant Storage
```

---

# 17. RAG Requirements

The RAG system shall retrieve relevant scholarship information based on the user's query.

Example:

```text
User Query:

"I am an OBC student pursuing MCA with an
annual family income of ₹1.8 lakh."
```

The RAG system shall:

```text
Query
 ↓
Generate Embedding
 ↓
Search Qdrant
 ↓
Retrieve Relevant Chunks
 ↓
Construct Context
 ↓
Send Context to LLM
 ↓
Generate Response
```

---

# 18. LLM Requirements

The LLM shall be used for:

* Natural-language query understanding
* Scholarship information explanation
* Summarization
* Eligibility explanation
* Question answering based on retrieved context

The LLM shall not independently determine final eligibility when the eligibility can be evaluated through deterministic rules.

---

# 19. Eligibility Rule Engine

The system shall use a rule-based engine for structured eligibility evaluation.

Example rules:

```text
Family Income <= Maximum Income

AND

Student Category matches Required Category

AND

Course matches Required Course

AND

Academic Percentage >= Minimum Percentage

AND

State/Domicile matches Required State
```

The rule engine shall evaluate each applicable condition separately.

Example:

```text
Income Requirement        PASS
Category Requirement      PASS
Course Requirement        PASS
Percentage Requirement    PASS
State Requirement         PASS
```

Final result:

```text
Potentially Eligible
```

---

# 20. Eligibility Result

The system shall provide more than a simple "Eligible/Not Eligible" result.

It shall show:

```text
Scholarship Name

Eligibility Status

Matched Conditions
Failed Conditions

Explanation

Required Documents

Application Deadline

Source
```

Example:

```text
Scholarship A

Status: Potentially Eligible

✓ Income requirement satisfied
✓ Category requirement satisfied
✓ Course requirement satisfied
✓ Academic requirement satisfied

Required Documents:
- Income Certificate
- Category Certificate
- Marksheet
- College ID
```

---

# 21. Explainability Requirement

The system shall explain why a student matches or does not match each eligibility criterion.

For example:

```text
Requirement:
Annual income must be below ₹2,50,000

Student income:
₹1,80,000

Result:
PASS
```

If a condition fails:

```text
Requirement:
Minimum graduation percentage = 70%

Student percentage:
64%

Result:
FAIL
```

This makes the system easier to understand and audit.

---

# 22. Natural Language Assistant

The system shall provide an AI assistant through which students can ask questions such as:

```text
"What scholarships are available for MCA students?"

"I belong to OBC category. What scholarships may be applicable?"

"What documents do I need?"

"What happens if my income is ₹2.2 lakh?"

"Which scholarship has the nearest deadline?"
```

The assistant shall retrieve relevant information from the scholarship knowledge base before generating answers where applicable.

---

# 23. What-If Eligibility Simulator

The system may provide a what-if feature.

Example:

```text
Current Income:
₹1,80,000

Simulated Income:
₹2,20,000
```

The system shall re-evaluate applicable scholarship rules using the simulated values.

This feature will allow students to understand how changes in their information affect potential eligibility.

---

# 24. Required Document Identification

For each scholarship, the system shall display the required documents.

Example:

```text
Required Documents

✓ Aadhaar Card
✓ Marksheet
✓ Income Certificate
✓ Category Certificate
✓ Bank Details
✓ College ID
```

The system may also identify missing documents from the student's profile.

---

# 25. Profile Completeness

The system may calculate profile completion.

Example:

```text
Profile Completion: 85%

Missing:
- Income Certificate
- Bank Details
```

This helps students prepare before starting an application.

---

# 26. Application Preparation

After selecting a scholarship, the system shall prepare application data.

The application data may contain:

```text
Student Information
Academic Information
Financial Information
Category Information
Scholarship Information
Required Documents
```

The data may be exported as:

```text
Excel
PDF
JSON
```

---

# 27. RPA Requirements

UiPath shall automate repetitive application-related activities.

Example workflow:

```text
Read Application Data
        ↓
Open Simulated Portal
        ↓
Login
        ↓
Select Scholarship
        ↓
Enter Student Information
        ↓
Enter Academic Information
        ↓
Enter Financial Information
        ↓
Upload Documents
        ↓
Validate Fields
        ↓
Save Application Draft
        ↓
Generate Automation Report
```

---

# 28. RPA Error Handling

The UiPath workflow shall handle common errors such as:

* Missing student information
* Missing document
* Invalid field
* Website unavailable
* Incorrect input format
* Duplicate application

The automation shall log the error instead of silently failing.

---

# 29. Admin Requirements

The administrator shall have an admin dashboard.

The dashboard may provide:

```text
Total Students
Total Scholarships
Active Scholarships
Applications Prepared
Pending Applications
Recent Activities
```

The administrator shall be able to:

* Add scholarships
* Edit scholarships
* Delete/deactivate scholarships
* Upload documents
* Update eligibility rules
* View students
* View applications

---

# 30. Search and Filtering

Students shall be able to filter scholarships based on:

```text
State
Category
Education Level
Course
Income Limit
Gender
Deadline
Scholarship Provider
```

The system shall support both structured filtering and natural-language search.

---

# 31. Scholarship Source and Traceability

Each scholarship shall have a source reference.

The system should display information such as:

```text
Source:
Official Scholarship Guidelines

Document:
Scholarship_A_Guidelines.pdf

Page:
4

Last Updated:
Date
```

The purpose is to allow users to verify the information used by the assistant.

---

# 32. Notifications

The system may provide notifications for:

* Upcoming deadlines
* Missing documents
* Profile completion
* Application status changes

Example:

```text
Scholarship deadline is approaching in 7 days.
```

---

# 33. Audit Logging

The system shall maintain audit information for important operations.

Examples:

```text
User Login
Scholarship Created
Scholarship Updated
Rule Updated
Document Uploaded
Eligibility Checked
Application Prepared
RPA Executed
```

This can be stored in PostgreSQL.

---

# 34. Non-Functional Requirements

## 34.1 Performance

The system should provide normal API responses within an acceptable response time under normal academic demonstration load.

RAG and LLM responses may require additional processing time depending on the selected model/API.

---

## 34.2 Security

The system shall implement:

* JWT authentication
* Password hashing
* Role-based authorization
* Input validation
* Secure API endpoints
* Controlled file uploads
* Protection against unauthorized access

Sensitive student information shall not be exposed to unauthorized users.

---

## 34.3 Reliability

The system should handle:

* Invalid input
* Missing documents
* Failed API calls
* AI service failures
* Database failures
* RPA failures

with appropriate error messages.

---

## 34.4 Maintainability

The system shall use modular architecture.

Major modules:

```text
Authentication
Student Management
Scholarship Management
Eligibility Engine
RAG Service
AI Assistant
Application Management
RPA Integration
Admin Management
Audit Logging
```

---

## 34.5 Scalability

The architecture shall allow additional scholarship schemes, users, documents, and AI capabilities to be added without major changes to the existing system.

---

## 34.6 Usability

The interface shall be:

* Simple
* Responsive
* Easy to understand
* Suitable for students with limited technical knowledge

Eligibility results shall use clear explanations instead of technical terminology.

---

# 35. System Architecture

The proposed high-level architecture is:

```text
                         ┌──────────────────┐
                         │     STUDENT      │
                         └────────┬─────────┘
                                  │
                                  ▼
                       ┌────────────────────┐
                       │   React Frontend   │
                       │    React + Vite    │
                       └─────────┬──────────┘
                                 │
                                 │ REST API
                                 ▼
                       ┌────────────────────┐
                       │    Spring Boot    │
                       │   Main Backend    │
                       └─────────┬──────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                  │
              ▼                  ▼                  ▼
       ┌─────────────┐   ┌─────────────┐   ┌──────────────┐
       │ PostgreSQL  │   │    Redis    │   │ AI Service   │
       │             │   │  Optional   │   │   FastAPI    │
       └─────────────┘   └─────────────┘   └──────┬───────┘
                                                   │
                                  ┌────────────────┼───────────────┐
                                  │                │               │
                                  ▼                ▼               ▼
                              Qdrant        Embedding Model      LLM
                                  │
                                  ▼
                         Scholarship Documents
                                  │
                                  ▼
                              RAG Result
                                  │
                                  ▼
                         Spring Boot Backend
                                  │
                                  ▼
                         ┌────────────────┐
                         │     UiPath     │
                         │  RPA Workflow  │
                         └───────┬────────┘
                                 │
                                 ▼
                     Simulated Scholarship Portal
```

---

# 36. Data Flow

## Level 0 Data Flow

```text
Student
   │
   │ Student Information
   ▼
Smart Scholarship Eligibility Assistant
   │
   ├──────────────► Scholarship Information
   │
   ├──────────────► Eligibility Result
   │
   ├──────────────► Explanation
   │
   ├──────────────► Required Documents
   │
   └──────────────► Application Data
```

---

# 37. Detailed Eligibility Flow

```text
Student Profile
       ↓
Validate Input
       ↓
Retrieve Applicable Scholarships
       ↓
Retrieve Scholarship Rules
       ↓
Rule Engine
       ↓
Evaluate Individual Conditions
       ↓
Generate Eligibility Result
       ↓
Retrieve Supporting Information
       ↓
LLM Explanation
       ↓
Display Result
```

---

# 38. RAG Flow

```text
Scholarship PDF
       ↓
Text Extraction
       ↓
Text Cleaning
       ↓
Text Chunking
       ↓
Embedding Generation
       ↓
Qdrant
       ↓
Vector Similarity Search
       ↓
Relevant Context
       ↓
LLM
       ↓
Natural Language Response
```

---

# 39. RPA Flow

```text
Eligibility Result
       ↓
Student Selects Scholarship
       ↓
Prepare Application Data
       ↓
Generate Excel/JSON
       ↓
UiPath Reads Data
       ↓
Open Simulated Application Portal
       ↓
Fill Form
       ↓
Upload Documents
       ↓
Validate
       ↓
Save Draft
       ↓
Generate Automation Log
```

---

# 40. Business Rules

The system shall follow these general rules:

### Rule 1: Income

```text
Student Income <= Scholarship Maximum Income
```

If true:

```text
Income Criterion = PASS
```

Otherwise:

```text
Income Criterion = FAIL
```

### Rule 2: Academic Percentage

```text
Student Percentage >= Minimum Required Percentage
```

### Rule 3: Category

```text
Student Category ∈ Eligible Categories
```

### Rule 4: Course

```text
Student Course ∈ Eligible Courses
```

### Rule 5: State/Domicile

```text
Student State/Domicile ∈ Eligible States
```

### Rule 6: Gender

If a scholarship has a gender restriction:

```text
Student Gender = Required Gender
```

### Rule 7: Deadline

If:

```text
Current Date > Application Deadline
```

the scholarship shall be marked:

```text
Application Closed
```

### Rule 8: Multiple Conditions

When multiple mandatory conditions exist:

```text
Condition 1 AND
Condition 2 AND
Condition 3 AND
Condition 4
```

must be satisfied for the student to be classified as **Potentially Eligible**.

---

# 41. Important AI Safety and Accuracy Rule

The system shall distinguish between:

```text
Rule-Based Eligibility Result
```

and:

```text
AI-Generated Explanation
```

The LLM shall not be allowed to override deterministic eligibility rules.

The system shall use language such as:

> "Potentially Eligible"

rather than guaranteeing that a student will receive a scholarship.

The final approval remains subject to verification by the scholarship authority.

---

# 42. Novelty of the Proposed System

The proposed system combines multiple technologies into a single workflow:

```text
Student Profile
       +
Scholarship Knowledge Base
       +
RAG
       +
LLM
       +
Rule Engine
       +
Qdrant
       +
RPA
```

The major distinguishing features are:

1. AI-powered natural-language scholarship search.
2. RAG-based retrieval from scholarship guidelines.
3. Deterministic rule-based eligibility checking.
4. Explainable eligibility results.
5. Source-aware AI responses.
6. What-if eligibility simulation.
7. Automated application data preparation.
8. UiPath-based repetitive form automation.
9. Missing-document identification.
10. Admin-controlled scholarship knowledge base.

---

# 43. Feasibility

The proposed system is technically feasible because it uses established technologies:

```text
React
Spring Boot
PostgreSQL
Qdrant
Python
FastAPI
LLM APIs
UiPath
Docker
```

The initial prototype can use a limited number of scholarship schemes and a simulated application portal.

The system can later be extended to support a larger scholarship database and additional automation workflows.

---

# 44. Limitations

The initial system may have the following limitations:

1. Scholarship information depends on the quality and freshness of source documents.
2. LLM responses may require verification.
3. Some scholarship portals may have CAPTCHA or other automation restrictions.
4. Real government portal submission may not be automated.
5. Initial prototype may contain a limited number of scholarship schemes.
6. OCR-based document processing may not work perfectly for poor-quality scanned documents.

---

# 45. Future Enhancements

Future versions may include:

* More scholarship sources
* Automatic scholarship information updates
* Multilingual support
* Hindi and English voice assistant
* OCR-based document verification
* Advanced document classification
* Email/SMS notifications
* Mobile application
* Advanced recommendation engine
* Scholarship deadline monitoring
* Automated document validation
* Institution-level dashboards
* Advanced analytics
* Cloud deployment
* More sophisticated agentic workflows
* Integration with approved external APIs

---

# 46. Expected Output

The final prototype should demonstrate the following workflow:

```text
Student enters information
             ↓
System validates profile
             ↓
Scholarship information is retrieved
             ↓
Eligibility rules are evaluated
             ↓
Potentially eligible scholarships are displayed
             ↓
Reasons are displayed
             ↓
Required documents are displayed
             ↓
Student selects scholarship
             ↓
Application data is prepared
             ↓
UiPath performs repetitive application tasks
             ↓
Application draft/report is generated
```

---

# 47. Expected Social Impact

The proposed system aims to:

* Reduce the time required to search for scholarships.
* Make scholarship requirements easier to understand.
* Reduce repetitive manual work.
* Help students identify potentially relevant opportunities.
* Reduce errors during application-data preparation.
* Improve accessibility of scholarship information.

The system is intended as an **assistance and decision-support platform**, not as an authority for final scholarship approval.

---

# 48. Project Success Criteria

The prototype will be considered successful if it can demonstrate:

1. Successful student profile creation.
2. Successful scholarship data management.
3. Successful scholarship document ingestion.
4. Successful Qdrant-based retrieval.
5. Successful natural-language scholarship query.
6. Successful rule-based eligibility evaluation.
7. Clear explanation of passed and failed conditions.
8. Required-document identification.
9. Application data generation.
10. Successful UiPath automation on the simulated application portal.
11. Appropriate handling of invalid or incomplete information.
12. Source/reference display for retrieved scholarship information.

---

# 49. Final Technology Architecture

The finalized technology stack for the project is:

```text
FRONTEND
React + Vite
Material UI
Axios
React Router


MAIN BACKEND
Spring Boot
Spring Web
Spring Data JPA
Hibernate
Spring Security
JWT


DATABASE
PostgreSQL


VECTOR DATABASE
Qdrant


AI/RAG SERVICE
Python
FastAPI
PyMuPDF
Sentence Transformers
Qdrant Client
LLM API


RPA
UiPath


OPTIONAL
Redis
Docker
Docker Compose


DEVELOPMENT
Git
GitHub
Postman
IntelliJ IDEA
VS Code
```

## Final System Concept

```text
                         SMART SCHOLARSHIP
                         ELIGIBILITY ASSISTANT
                                  │
                ┌─────────────────┴─────────────────┐
                │                                   │
                ▼                                   ▼
        STUDENT ASSISTANCE                    ADMIN MANAGEMENT
                │                                   │
                ▼                                   ▼
        Student Profile                      Scholarship Data
                │                                   │
                └─────────────────┬─────────────────┘
                                  ▼
                         SPRING BOOT BACKEND
                                  │
                 ┌────────────────┼────────────────┐
                 │                │                │
                 ▼                ▼                ▼
            PostgreSQL        Eligibility       AI/RAG
                              Rule Engine        Service
                                                  │
                                                  ▼
                                                Qdrant
                                                  │
                                                  ▼
                                            Scholarship PDFs
                                                  │
                                                  ▼
                                                 LLM
                                                  │
                                                  ▼
                                      Explainable AI Response
                                                  │
                                                  ▼
                                           Application Data
                                                  │
                                                  ▼
                                               UiPath
                                                  │
                                                  ▼
                                     Simulated Application Portal
```

This gives you a clean separation of responsibilities: **Spring Boot handles the application and business layer, PostgreSQL handles structured data, Qdrant handles semantic scholarship knowledge, the Python service handles RAG/LLM operations, and UiPath handles repetitive browser/data-entry automation.** Redis remains optional rather than becoming another mandatory piece of the architecture.

