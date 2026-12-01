# EXMID Mega Bridge Inventory Dashboard
**Version 1.0**

## 1. Overview

The **EXMID Mega Bridge Inventory Dashboard** is a web-based platform developed to support the inventory management, monitoring, and administration of mega bridges and major bridge infrastructure under the responsibility of the Ministry of Public Works and Transport (MPWT), Cambodia.

The system provides a centralized dashboard for viewing and managing bridge inventory information through an interactive interface. It is designed to support more systematic bridge asset information management, improve data accessibility, and provide a foundation for future development of a comprehensive Bridge Asset Management System.

## 2. Version 1.0 – Key Features

Version 1.0 establishes the initial operational framework of the EXMID dashboard, including:

- **Bridge Inventory Dashboard:** Displays bridge inventory information in a structured and user-friendly interface.
- **Bridge Information:** Provides access to key bridge attributes, including identification, location, structural characteristics, dimensions, construction information, and responsible organizations.
- **Interactive Visualization:** Supports visual presentation of bridge inventory information through dashboard elements, maps, and data summaries.
- **User Authentication:** Provides secure user login through Supabase Authentication.
- **User Management:** Allows authorized administrators to create, manage, activate, deactivate, and assign roles to system users.
- **Role-Based Access:** Establishes three user roles: Administrator, Editor, and Viewer.

## 3. User Roles and Access

| Role | Main Responsibilities |
|---|---|
| **Administrator** | Full system administration, including user management and access to authorized system functions. |
| **Editor** | Intended for authorized personnel responsible for bridge inventory data management and updates. |
| **Viewer** | Read-only access to bridge inventory information and dashboard functions. |

*Note: The availability of specific bridge data editing and reporting functions is subject to the implementation of subsequent development phases.*

## 4. Technology and Platform

The initial version is developed using the following technologies:

- **Frontend:** HTML, CSS, and JavaScript
- **Authentication:** Supabase Authentication
- **Database and Backend Services:** Supabase
- **Serverless API:** Vercel API Functions
- **Source Code Management:** GitHub
- **Deployment and Hosting:** Vercel

## 5. Development Objectives

Version 1.0 serves as the foundation for the progressive development of the EXMID Bridge Asset Management System.

The proposed next development phases include:

1. **Database Integration:** Migrate embedded bridge inventory data into a centralized Supabase database.
2. **Bridge Inventory Management:** Implement authorized functions to add, edit, update, and delete bridge records.
3. **Reporting and Documentation:** Develop bridge information reports and printable bridge inventory profiles.
4. **Inspection and Maintenance Management:** Integrate bridge inspection records, condition assessments, maintenance planning, and maintenance history.
5. **GIS and Network Integration:** Enhance spatial visualization and integrate bridge locations with the road network.
6. **Risk and Resilience Assessment:** Progressively incorporate disaster risk, climate vulnerability, and transport network criticality information.

## 6. Version Information

| Item | Description |
|---|---|
| System | EXMID Mega Bridge Inventory Dashboard |
| Version | 1.0 |
| Status | Initial Development / Baseline Version |
| Organization | Ministry of Public Works and Transport (MPWT), Cambodia |
| Responsible Department | Expressway, Mega Bridge and Investment Department|
| Repository | EXMID Dashboard |
| Deployment | Vercel |

## 7. Disclaimer

This platform is an evolving digital tool intended to support bridge inventory management and infrastructure monitoring. The accuracy and completeness of the information depend on the availability, verification, and updating of official bridge records.

Version 1.0 represents the initial dashboard and user authentication framework. Additional database management, reporting, inspection, maintenance, GIS, and asset management functions will be introduced progressively in subsequent versions.

---

**EXMID Mega Bridge Inventory Dashboard**  
*Supporting Digital Transformation and Systematic Bridge Asset Information Management in Cambodia.*
