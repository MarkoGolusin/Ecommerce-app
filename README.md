# Full-Stack E-Commerce Application

### Homepage
![Homepage](screenshot/homepage.png)

### Categories
![Products](screenshot/categories.png)

### Shopping Cart
![Shopping Cart](screenshot/cart.png)

### System Architecture Diagram
![System Architecture](screenshot/System-Architecture-diagram.PNG)

### Database Diagram
![Database](screenshot/Database-diagram.PNG)


Full-stack e-commerce web application developed to provide users with a modern online shopping experience. The application allows users to browse products, explore categories, view product details, manage their shopping carts, create accounts, and complete purchases through an integrated payment system.

The project was developed using React, TypeScript, Tailwind CSS, Vite, and React Router for the frontend, while the backend was built with Node.js, Express, and TypeScript. PostgreSQL is used as the relational database, with Prisma ORM handling database operations and migrations. Additional technologies include JWT and bcrypt for authentication, Zod for data validation, Stripe for payment processing, and Swagger/OpenAPI for API documentation. Automated testing is implemented using Vitest, Supertest, React Testing Library, and Playwright.

The frontend provides a responsive and modern user interface that allows users to navigate the application and browse available products. Users can search for products, explore different categories, view product information, and add items to their shopping carts. The application also supports light and dark themes to improve the user experience.
The authentication system allows users to register, log in, and access protected parts of the application. User passwords are securely hashed using bcrypt, while JSON Web Tokens (JWT) are used to manage authentication through HTTP-only cookies. Protected routes ensure that certain pages are accessible only to authenticated users.
The shopping cart allows users to add products, remove items, and modify product quantities. Cart information is stored in the PostgreSQL database, allowing users to retain their shopping cart between sessions. The application automatically calculates item totals and the overall cart value.
The checkout process allows users to enter their shipping information and proceed with payment through Stripe Checkout. The backend creates payment sessions and processes payment notifications through Stripe webhooks. Checkout information, including purchased product details and payment status, is stored in the database.
The backend provides a RESTful API developed with Node.js and Express. It handles user authentication, product retrieval, shopping cart operations, and checkout functionality. Input validation is implemented using Zod, while Helmet provides additional HTTP security headers. Swagger UI is integrated to provide interactive API documentation.

### Technologies and Tools

The frontend was developed using React and TypeScript, with Vite serving as the development and build tool. Tailwind CSS was used for styling and creating a responsive interface, while React Router handles navigation between application pages.
The backend was developed using Node.js, Express, and TypeScript. PostgreSQL is used as the relational database, while Prisma ORM manages database operations, models, and migrations.
User authentication is implemented using JSON Web Tokens and bcrypt for password hashing. Stripe is used to integrate payment processing, while Zod provides validation for incoming API requests.
The application also uses Vitest and Supertest for backend testing, Vitest and React Testing Library for frontend component testing, and Playwright for end-to-end browser testing. Git and GitHub are used for version control and project management.

### Database Design

The application uses PostgreSQL to store and manage its data. The database contains entities for users, products, categories, shopping carts, cart items, and checkout records.
Prisma ORM is used to define database models, establish relationships between entities, and manage database migrations. The database structure supports relationships between users and their shopping carts, products and categories, and checkout records and purchased items.

### Testing

Automated testing was implemented to verify the functionality and reliability of the application. Backend tests use Vitest and Supertest to verify API endpoints, authentication, product retrieval, and shopping cart operations.Frontend tests use Vitest and React Testing Library to verify the behavior and rendering of individual components and pages. Playwright is used for end-to-end testing to simulate real user interactions, including registration, login, product browsing, shopping cart management, and checkout navigation.

### API Documentation

The backend API is documented using Swagger UI and the OpenAPI specification. This provides an interactive interface where developers can explore available endpoints, review request and response structures, and test API functionality.The documentation is available locally at http://localhost:5000/api-docs when the backend server is running.

### Installation and Execution

To run the application locally, Node.js, npm, and PostgreSQL must be installed. The project repository should first be cloned from GitHub, after which the backend and frontend dependencies must be installed separately.The backend requires environment variables for the database connection, authentication configuration, frontend URL, and Stripe integration. The frontend requires an environment variable containing the backend API URL.
After configuring the environment variables and creating the PostgreSQL databases, Prisma migrations must be executed to create the database structure. The database can then be populated with sample products using the Prisma seed command.
The backend is started using npm run dev from the backend directory, while the frontend is started using npm run dev from the frontend directory. Once both servers are running, the application can be accessed through the browser.

### Future Improvements

Possible future improvements include developing an administrative dashboard for managing products and orders, implementing product image uploads, introducing order history and tracking, and sorting functionality.

### Author
Marko Golusin
GitHub: https://github.com/MarkoGolusin
Project Repository: https://github.com/MarkoGolusin/Ecommerce-app

