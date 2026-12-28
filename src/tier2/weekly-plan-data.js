// Tier 2 weekly execution plan (even semester, Jan–May 2027).
// Same courses, hours and calendar as Tier 1 (src/weekly-plan-data.js), with easier content:
// it prepares students for mass-recruiter and service-company hiring (roughly ₹3.5–8 lakh CTC),
// where tests use easy-to-medium coding problems, pseudo-code and output questions, SQL and CS basics.
// Each course: 16 weeks, each week = { t: short title, topics, practice, check }.

const dsa4 = {
  id: 'dsa4',
  name: 'Data Structures and Algorithms',
  programs: 'CSE 4th and CSE AIML 4th (5 × 2 h a week, 160 h in each program)',
  outcome: 'Solve easy problems on every core data structure, and easier medium ones, within service-company test time limits.',
  rhythm: [
    'Identical lectures in both programs: same 80 lectures, same daily topics, same tests (one language: C, C++, Java or Python).',
    'Lectures 1–4: concept, worked example, then guided practice in pairs. Lecture 5: 60-minute contest of 2–3 easy problems, then the editorial.',
    'Easy problems first, easy-medium once the easy set is solved. Every week adds 10 pseudo-code and output questions in service-company format.',
    'Weekly target: 10 problems, plus the optional stretch tasks. Contests and mock tests are AI-free.',
  ],
  weeks: [
    { t: 'Diagnostic; basics', topics: 'Diagnostic (lecture 1). Language set-up, input and output, conditions, loops and functions.', practice: 'Platform accounts; 10 warm-up problems.', check: 'Diagnostic; practice groups formed' },
    { t: 'Arrays I', topics: 'Traversal, sum and average, largest and second largest, reverse, linear search.', practice: 'Problem set: basic arrays.', check: 'Contest 1' },
    { t: 'Arrays II; complexity', topics: 'Big-O for simple loops; prefix sums; rotating and merging arrays; 2D arrays and matrix basics.', practice: 'Problem set: arrays, easy.', check: 'Contest 2' },
    { t: 'Strings', topics: 'String functions, palindromes, reversing words, counting vowels and characters, simple compression.', practice: 'Problem set: strings.', check: 'Contest 3' },
    { t: 'Hashing basics', topics: 'Maps and sets in the chosen language; frequency counts, duplicates, first non-repeating element, pair sum.', practice: 'Problem set: maps and sets.', check: 'Contest 4' },
    { t: 'Searching and sorting', topics: 'Linear and binary search; bubble, selection and insertion sort; merge sort; built-in sort with custom order.', practice: 'Problem set: search and sort.', check: 'Contest 5' },
    { t: 'Recursion basics', topics: 'Base case and recursive case; factorial, Fibonacci, power and digit sums; recursion on arrays and strings.', practice: 'Problem set: recursion.', check: 'Contest 6' },
    { t: 'Number problems; mid-sem', topics: 'Primes, GCD and LCM, digit problems, special numbers, pattern printing; revision.', practice: 'Revision of weeks 2–7.', check: 'Mid-semester re-test; groups reviewed' },
    { t: 'Two pointers, windows', topics: 'Pair sum on sorted arrays, removing duplicates, fixed-size windows, longest substring without repeats.', practice: 'Problem set: pointers and windows, easy.', check: 'Contest 7' },
    { t: 'Linked lists', topics: 'Singly linked list: insert, delete, search, reverse, middle node, detecting a loop.', practice: 'Problem set: linked lists.', check: 'Contest 8' },
    { t: 'Stacks and queues', topics: 'Stack and queue with arrays and lists; balanced brackets; reversing with a stack; next greater element.', practice: 'Problem set: stacks and queues.', check: 'Contest 9' },
    { t: 'Trees basics', topics: 'Binary tree terms; preorder, inorder, postorder and level order; height and node count; BST search and insert.', practice: 'Problem set: trees, easy.', check: 'Contest 10' },
    { t: 'Heaps and graphs intro', topics: 'Priority queue use (k largest, k smallest); graph representation; BFS and DFS on small graphs and grids.', practice: 'Problem set: heaps and traversal.', check: 'Contest 11' },
    { t: 'Greedy and DP basics', topics: 'Greedy coin change and activity selection; DP idea through Fibonacci, climbing stairs and maximum subarray.', practice: 'Problem set: greedy and DP, easy.', check: 'Contest 12' },
    { t: 'Placement test patterns', topics: 'TCS NQT, Infosys, Accenture, Cognizant and Capgemini coding styles; pseudo-code and output questions.', practice: 'Two timed practice tests.', check: 'Contest 13' },
    { t: 'Mock tests; end-term', topics: 'Timed tests in service-company format, error review, weak-topic revision.', practice: 'Two full-length mock tests.', check: 'End-term test; individual gap report' },
  ],
};

const backend4 = {
  id: 'backend4',
  name: 'Backend Engineering (Node.js and Express)',
  programs: 'CSE 4th and CSE AIML 4th (3 × 2 h a week, 4 in weeks 13–16; 104 h in each program)',
  outcome: 'Build a REST API with Express, MongoDB and SQL, add login, write the common SQL interview queries, and deploy the API on AWS.',
  rhythm: [
    'Guided semester project from week 6: a student, library or event management API, built from a starter template one feature at a time.',
    'Lecture 1: concept and live demo. Lectures 2–3: build the week’s feature with the trainer, then on your own.',
    'Foundation level, same in both programs. Week 13: API on the Linux VM. AWS module (12 h, weeks 13–15): IAM, EC2 and S3, step by step.',
  ],
  weeks: [
    { t: 'Diagnostic; JavaScript refresher', topics: 'Diagnostic. Variables, functions, arrays, objects and loops in JavaScript.', practice: 'JavaScript warm-up exercises; Git repository created.', check: 'Diagnostic recorded' },
    { t: 'JavaScript for the backend', topics: 'Array methods (map, filter, find), objects and JSON, modules; callbacks and promises.', practice: 'Exercises on arrays and JSON.', check: 'Exercise set submitted' },
    { t: 'async/await; Node.js basics', topics: 'async/await with try-catch; running scripts with Node; npm and package.json; the fs module.', practice: 'Script that reads and writes a JSON file.', check: 'Lab sign-off' },
    { t: 'HTTP and REST basics', topics: 'Requests and responses, methods, status codes and headers; a raw Node server; testing with Postman.', practice: 'Raw server with two routes.', check: 'HTTP quiz' },
    { t: 'Express basics', topics: 'Express set-up, routes, route parameters, query strings, JSON request bodies.', practice: 'Express API with in-memory data.', check: 'Mini-task: GET and POST routes' },
    { t: 'Middleware and CRUD', topics: 'Middleware and its order, error handling, full CRUD on in-memory data; project kick-off from the starter template.', practice: 'CRUD routes for the project.', check: 'Project use case chosen' },
    { t: 'MongoDB basics', topics: 'Documents and collections; Atlas and Compass; insert, find, update and delete.', practice: 'CRUD in the MongoDB shell.', check: 'MongoDB quiz' },
    { t: 'Mongoose; mid-sem', topics: 'Schemas and models, connecting the API to MongoDB, simple validation; revision.', practice: 'Project data moved to MongoDB.', check: 'Milestone 1: CRUD API on MongoDB' },
    { t: 'SQL basics with PostgreSQL', topics: 'Tables, data types, primary and foreign keys; INSERT, SELECT, WHERE, ORDER BY; inner and left joins.', practice: '20 SQL queries on a sample database.', check: 'SQL query test' },
    { t: 'SQL interview queries; SQL from Node', topics: 'GROUP BY and HAVING, second-highest salary, duplicates, subqueries; running queries from Node (pg).', practice: 'One project route on PostgreSQL; 15 interview queries.', check: 'SQL interview drill' },
    { t: 'Login and protected routes', topics: 'Password hashing with bcrypt, JWT login, protecting routes, a simple admin role.', practice: 'Sign-up, login and one protected route.', check: 'Auth demo' },
    { t: 'Validation, errors, Git', topics: 'Input validation, consistent error responses, Swagger docs; Git branches, pull requests and merge conflicts.', practice: 'Validated routes; pull request merged.', check: 'Milestone 2: API with login and docs' },
    { t: 'Deployment; AWS foundations', topics: 'PM2 and Nginx on the Linux VM (with Linux); AWS account, IAM user, budget alarm; launching an EC2 instance.', practice: 'API live on the class Linux VM.', check: 'API reachable on a public URL' },
    { t: 'Deploying on AWS', topics: 'The API on EC2 with PM2; environment variables; file uploads to S3; connecting to a hosted database.', practice: 'API live on EC2 with S3 uploads.', check: 'API live on AWS' },
    { t: 'Testing; interview prep', topics: 'API tests in Postman and a first Jest test; AWS cost check and teardown; Node and REST interview questions.', practice: 'Postman test suite; interview question drill.', check: 'Tests passing' },
    { t: 'Demo and viva', topics: 'README with a simple architecture diagram; project demo; viva on how the API works; end-term.', practice: 'Demo rehearsal.', check: 'Demo, viva, end-term' },
  ],
};

const linux4 = {
  id: 'linux4',
  name: 'Linux',
  programs: 'CSE 4th and CSE AIML 4th (3 × 2 h a week, 96 h in each program); optional target: LPI Linux Essentials 2.0 (010-200)',
  outcome: 'Work confidently at the Linux command line (files, users, permissions, processes, packages, networking), write simple shell scripts, answer OS interview questions and host the backend project.',
  rhythm: [
    'Identical lectures in both programs on Ubuntu LTS lab VMs, each with an optional stretch task. Every lecture is hands-on, with a command sheet for the week.',
    'Core Linux Essentials topics by week 12, firewall and logs in weeks 13–14, practice tests in weeks 15–16. The exam is optional, after the semester.',
    'OS concepts for interviews stay in week 12. Joint week with Backend: week 13 (hosting the API).',
  ],
  weeks: [
    { t: 'Diagnostic; getting started', topics: 'Diagnostic. What Linux and open source are; distributions; lab VM set-up; the terminal and shell.', practice: 'Working VM for every student.', check: 'Environment check' },
    { t: 'Navigating files', topics: 'pwd, ls, cd, absolute and relative paths; mkdir, cp, mv, rm; getting help with man and --help.', practice: 'File-navigation drills.', check: 'Command quiz' },
    { t: 'Viewing and editing files', topics: 'cat, less, head, tail; nano and vim basics; wildcards; the file system hierarchy.', practice: 'Edit configuration files in nano and vim.', check: 'Lab sign-off' },
    { t: 'Users and permissions', topics: 'Users and groups; read, write and execute; chmod with numbers and letters; chown; sudo.', practice: 'Shared folder for a team.', check: 'Command-line lab test' },
    { t: 'Pipes and searching', topics: 'Redirection and pipes; grep, find, sort, uniq, wc, cut.', practice: 'Answer questions about a log file.', check: 'Lab sign-off' },
    { t: 'Processes and services', topics: 'ps, top, kill and signals; background jobs; starting and stopping services with systemctl.', practice: 'Find and stop a runaway process.', check: 'Lab sign-off' },
    { t: 'Installing software', topics: 'apt: install, remove, update and search; repositories; installing Node.js and PostgreSQL.', practice: 'Project stack installed.', check: 'Lab sign-off' },
    { t: 'Archives and disks; mid-sem', topics: 'tar, gzip and zip; df and du; checking disk space; mid-semester practical.', practice: 'Back up a folder to an archive.', check: 'Mid-semester practical' },
    { t: 'Shell scripting I', topics: 'Writing and running scripts; variables, reading input, if statements, for and while loops.', practice: 'Three short scripts from a task list.', check: 'Script quiz' },
    { t: 'Shell scripting II; cron', topics: 'Script arguments and exit codes, simple functions; scheduling with cron.', practice: 'Backup script on a cron schedule.', check: 'Automation script submitted' },
    { t: 'Networking and SSH', topics: 'IP addresses, ports and DNS; ip, ping, ss and curl; SSH logins, key-based SSH and scp.', practice: 'Key-based SSH between two VMs.', check: 'Lab sign-off' },
    { t: 'OS concepts for interviews', topics: 'Processes and threads, CPU scheduling, memory and paging, deadlocks, file systems, in interview-answer form.', practice: 'Interview-question drill.', check: 'OS concepts quiz' },
    { t: 'Server setup (joint with Backend)', topics: 'SSH and ufw firewall basics; Nginx as a reverse proxy; hosting the Express API with PM2.', practice: 'API live on the class Linux VM.', check: 'API reachable on a public URL' },
    { t: 'Logs and troubleshooting', topics: 'journalctl and /var/log; fixing a full disk, a stopped service and a wrong permission.', practice: 'Fix a deliberately broken server.', check: 'Troubleshooting lab' },
    { t: 'Git and Docker intro', topics: 'Git from the command line; running containers with Docker; a simple Dockerfile for the API; Linux Essentials practice test 1.', practice: 'API running in a container.', check: 'Practice test 1' },
    { t: 'Practice test; end-term', topics: 'Linux Essentials practice test 2 and review; end-term practical exam.', practice: 'Practice test review.', check: 'End-term practical; readiness level' },
  ],
};

const ml4 = {
  id: 'ml4',
  name: 'Machine Learning',
  programs: 'CSE AIML 4th only (3 × 2 h a week, 96 h)',
  outcome: 'Clean and explore a dataset, train and compare the standard scikit-learn models, explain the metrics in an interview, and show a working model in a simple app.',
  rhythm: [
    'Python notebooks throughout (NumPy, pandas, scikit-learn), with a starter notebook for every lab.',
    'Each concept is taught with one worked example, then a guided lab on a small, clean dataset before students try their own.',
    'Joint week with Backend: week 14 serves the trained model through a small API and a Streamlit page.',
  ],
  weeks: [
    { t: 'Diagnostic; Python refresher', topics: 'Diagnostic. Lists, dictionaries, functions and loops in Python; Jupyter notebooks.', practice: 'Python warm-up exercises.', check: 'Diagnostic recorded' },
    { t: 'NumPy', topics: 'Creating arrays, indexing and slicing, simple maths and statistics on arrays.', practice: 'NumPy exercises.', check: 'Lab sign-off' },
    { t: 'pandas I', topics: 'Reading CSV files, selecting rows and columns, filtering, sorting, handling missing values.', practice: 'Clean a small dataset.', check: 'Lab sign-off' },
    { t: 'pandas II; charts', topics: 'groupby and simple aggregation; bar, line, histogram and scatter charts with matplotlib and seaborn.', practice: 'EDA notebook on a given dataset.', check: 'EDA notebook submitted' },
    { t: 'Statistics and SQL basics', topics: 'Mean, median, mode, spread, distributions and correlation; SELECT, WHERE, GROUP BY for data questions.', practice: 'Answer ten questions with pandas and SQL.', check: 'Statistics and SQL quiz' },
    { t: 'ML basics; linear regression', topics: 'What ML is; supervised and unsupervised; train/test split; linear regression with scikit-learn; MAE and RMSE.', practice: 'First regression model.', check: 'Lab sign-off' },
    { t: 'Logistic regression', topics: 'Classification; logistic regression; accuracy, precision, recall and the confusion matrix.', practice: 'Classification lab.', check: 'Mini-project 1' },
    { t: 'KNN and decision trees; mid-sem', topics: 'k-nearest neighbours; decision trees; reading a tree; revision.', practice: 'Compare two classifiers.', check: 'Mid-semester test' },
    { t: 'Random forest; overfitting', topics: 'Random forest; overfitting and underfitting; cross-validation in simple terms.', practice: 'Random forest lab.', check: 'Lab sign-off' },
    { t: 'Preparing data', topics: 'Encoding categories, scaling numbers, a simple scikit-learn pipeline.', practice: 'Pipeline on the lab dataset.', check: 'Lab sign-off' },
    { t: 'Clustering', topics: 'k-means clustering, choosing k with the elbow method; PCA as an idea.', practice: 'Customer segmentation lab.', check: 'Lab sign-off' },
    { t: 'End-to-end model', topics: 'One complete project on a public dataset; saving the model with joblib.', practice: 'Model comparison table.', check: 'Model comparison report' },
    { t: 'Text basics', topics: 'Cleaning text, bag of words and TF-IDF, a simple sentiment classifier; how chatbots use text (links to AI Literacy).', practice: 'Sentiment classifier lab.', check: 'Lab sign-off' },
    { t: 'Using a model in an app (joint with Backend)', topics: 'Loading a saved model, a small Flask endpoint, a Streamlit page that calls it.', practice: 'Model served in a simple app.', check: 'Model endpoint live' },
    { t: 'Portfolio project; interview prep', topics: 'Finishing the project and README; common ML interview questions on metrics and models.', practice: 'Project completion; interview drill.', check: 'Project report submitted' },
    { t: 'Demo; end-term', topics: 'Project demo, viva on model choices, end-term.', practice: 'Demo rehearsal.', check: 'Demo, viva and end-term' },
  ],
};

const advdsa6 = {
  id: 'advdsa6',
  name: 'Advanced DSA',
  programs: 'CSE 6th (4 × 2 h a week, 128 h)',
  outcome: 'Clear service-company coding tests and technical interviews: solve easy problems reliably and medium ones often, and answer pseudo-code, output and CS fundamentals questions.',
  rhythm: [
    'Lectures 1–3: one pattern at a time, with problems tagged by company (TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini). Lecture 4: timed contest and editorial.',
    'Weeks 1–8 rebuild the 4th-semester foundations before new topics. Students who clear the diagnostic comfortably get a weekly medium-level challenge set.',
    'Weekly problem target: 12. Weeks 13–16 switch from new topics to company-format mock tests and interviews. All contests and mocks are AI-free.',
  ],
  weeks: [
    { t: 'Diagnostic test; revision', topics: 'Timed diagnostic in service-company format; complexity and language revision; challenge-set students identified.', practice: 'Revision set on loops, arrays and strings.', check: 'Diagnostic; challenge set assigned' },
    { t: 'Arrays', topics: 'Prefix sums, maximum subarray (Kadane), rotation, frequency of elements, leaders and missing numbers.', practice: 'Company-tagged set: arrays.', check: 'Contest 1' },
    { t: 'Strings', topics: 'Palindromes, anagrams, reversing words, counting characters, string compression and validation.', practice: 'Company-tagged set: strings.', check: 'Contest 2' },
    { t: 'Hashing, pointers, windows', topics: 'Hash-map counting, two-sum, two pointers on sorted arrays, fixed and variable sliding windows.', practice: 'Company-tagged set.', check: 'Contest 3' },
    { t: 'Searching and sorting', topics: 'Binary search, first and last occurrence, search in a rotated array; sorting-based problems.', practice: 'Company-tagged set.', check: 'Contest 4' },
    { t: 'Recursion and backtracking', topics: 'Recursion practice; subsets and permutations; generating combinations.', practice: 'Company-tagged set.', check: 'Contest 5' },
    { t: 'Lists, stacks, queues', topics: 'Linked-list reversal and merging; balanced brackets; next greater element; queue with two stacks.', practice: 'Company-tagged set.', check: 'Contest 6' },
    { t: 'Maths problems; mid-sem', topics: 'Primes and sieve, GCD, digits and base conversion, simple modular arithmetic; mid-semester re-test.', practice: 'Company-tagged set.', check: 'Mid-semester re-test; challenge set reviewed' },
    { t: 'Trees and BST', topics: 'Traversals, height, level order, BST search, insert and validation, lowest common ancestor in a BST.', practice: 'Company-tagged set.', check: 'Contest 7' },
    { t: 'Heaps and greedy', topics: 'k largest and k smallest, merging sorted lists; greedy on coins, intervals and activities.', practice: 'Company-tagged set.', check: 'Contest 8' },
    { t: 'Graphs', topics: 'BFS and DFS, number of islands, connected components, shortest path in an unweighted graph.', practice: 'Company-tagged set.', check: 'Contest 9' },
    { t: 'Dynamic programming basics', topics: 'Climbing stairs, house robber, coin change; longest common subsequence and grid paths.', practice: 'Company-tagged set.', check: 'Contest 10' },
    { t: 'Company tests I', topics: 'Timed tests in TCS NQT and Infosys formats; pseudo-code questions; speed and accuracy techniques.', practice: 'Two company-format mock tests.', check: 'Services mock OA 1' },
    { t: 'Company tests II', topics: 'Accenture, Cognizant, Capgemini and Wipro formats; output prediction in C, Java and Python.', practice: 'Two company-format mock tests.', check: 'Services mock OA 2' },
    { t: 'Mock interviews', topics: 'One-to-one technical interviews: a coding question plus OOP, DBMS, OS and networks basics; feedback rubric.', practice: 'At least one mock interview per student.', check: 'Mock interview rating' },
    { t: 'Final mocks; end-term', topics: 'Full-length company-format mock tests, error review, personal plan for the June–July bootcamp.', practice: 'Full-length mock tests.', check: 'End-term test; bootcamp gap plan' },
  ],
};

const mern6 = {
  id: 'mern6',
  name: 'Advanced Full Stack',
  programs: 'CSE 6th (3 × 2 h a week, 96 h)',
  outcome: 'Build and deploy a working MERN application with login, explain how the frontend and backend talk to each other, and present it in an interview.',
  rhythm: [
    'Team capstone from week 1 (teams of 3–4), picked from a list of guided projects with a starter repository.',
    'Lecture 1: concept and live coding. Lectures 2–3: capstone build time with trainer help at every table.',
    'AWS for developers, about 10 h: S3 uploads in week 10 and deployment in weeks 12–14, done step by step with the trainer.',
    'Core content ends in week 12; weeks 13–16 cover interview topics, hardening, demo day and the portfolio.',
  ],
  weeks: [
    { t: 'Diagnostic; capstone kick-off', topics: 'Diagnostic. Capstone teams and project choice; HTML, CSS and JavaScript refresher.', practice: 'Capstone proposal from the project list.', check: 'Capstone idea approved' },
    { t: 'JavaScript for React', topics: 'ES6 features, array methods, modules, fetch and async/await.', practice: 'Exercises; capstone repository from the starter template.', check: 'Repository reviewed' },
    { t: 'React basics', topics: 'Components, JSX, props and state; rendering lists; handling events.', practice: 'First capstone screens.', check: 'Lab sign-off' },
    { t: 'Hooks and forms', topics: 'useState and useEffect; controlled forms and simple validation; styling with Tailwind or Bootstrap.', practice: 'Capstone forms built.', check: 'Frontend skeleton demo' },
    { t: 'Routing and API calls', topics: 'React Router; calling an API with axios; loading and error states; Context for the logged-in user.', practice: 'Frontend connected to a mock API.', check: 'Lab sign-off' },
    { t: 'Express API', topics: 'Express routes, controllers and middleware for the capstone; testing with Postman.', practice: 'Capstone API with in-memory data.', check: 'API demo' },
    { t: 'MongoDB and integration', topics: 'Mongoose models; connecting the React frontend to the Express API; CORS.', practice: 'Data saved in MongoDB from the UI.', check: 'End-to-end flow working' },
    { t: 'Milestone 1; mid-sem', topics: 'Integration week: core features working end to end; code review; revision.', practice: 'Team integration.', check: 'Capstone milestone 1; mid-semester review' },
    { t: 'Login and roles', topics: 'JWT login, protected API routes, protected pages, user and admin roles.', practice: 'Login added to the capstone.', check: 'Auth demo' },
    { t: 'Uploads, search, pages', topics: 'File uploads with Multer and Amazon S3; search, filters and pagination.', practice: 'One upload and one list feature.', check: 'Feature demo' },
    { t: 'Testing and teamwork', topics: 'Postman tests and a first Jest test; Git branches and pull requests; a GitHub Actions workflow that runs the tests.', practice: 'Tests for the core routes.', check: 'Tests passing in CI' },
    { t: 'Milestone 2; AWS deploy', topics: 'Feature freeze; the API on EC2 with PM2; the React build on S3 or Amplify; environment variables.', practice: 'Capstone live on AWS.', check: 'Capstone milestone 2: deployed' },
    { t: 'Interview topics', topics: 'React and Node interview questions; TypeScript basics and Next.js as an introduction; explaining your architecture.', practice: 'Architecture write-up for the capstone.', check: 'Design presentation' },
    { t: 'Hardening', topics: 'Error handling, input checks, AWS cost review; README and demo video.', practice: 'README and demo video.', check: 'Release candidate' },
    { t: 'Demo day', topics: 'Capstone demos with interview-style questions on how it works.', practice: 'Demo rehearsal.', check: 'Demo day' },
    { t: 'Portfolio; end-term', topics: 'GitHub profile, project write-ups, resume bullets; end-term.', practice: 'Portfolio review.', check: 'Portfolio sign-off; end-term' },
  ],
};

const asd6 = {
  id: 'asd6',
  name: 'Advanced System Design',
  programs: 'CSE 6th (3 × 2 h a week, 96 h), system design from the foundations',
  outcome: 'Explain how web systems are built and scaled, design databases and APIs, solve common low-level design questions, and walk through a simple high-level design in an interview.',
  rhythm: [
    'Starts from the foundations and builds up: how the web works, APIs and databases first, then scaling, caching and queues, then design questions.',
    'Each week: two concept lectures with a short guided design exercise, and one lab on the team’s capstone.',
    'Team capstone (3–4 students, same team as Full Stack): a design document with diagrams, a database schema and an API list for the Full Stack project.',
    'Core content ends in week 12; weeks 13–16: design case studies, presentations and mock interviews.',
  ],
  weeks: [
    { t: 'Diagnostic; how the web works', topics: 'Design diagnostic; what system design is; client and server; DNS, HTTP and HTTPS; what happens when you open a URL.', practice: 'Draw the request path for a website.', check: 'Diagnostic; capstone teams' },
    { t: 'APIs', topics: 'REST principles, resources and endpoints, status codes, JSON; documenting an API.', practice: 'API list for the capstone.', check: 'API design review' },
    { t: 'Relational databases', topics: 'Tables, keys and relationships; ER diagrams; normalisation to third normal form.', practice: 'ER diagram for the capstone.', check: 'ER diagram review' },
    { t: 'SQL, indexes, transactions', topics: 'Joins, GROUP BY and subqueries for interviews; what an index does; transactions and ACID.', practice: 'Query set on the capstone schema.', check: 'SQL and DBMS quiz' },
    { t: 'NoSQL', topics: 'Document databases; SQL vs NoSQL and when to choose each; designing a MongoDB schema.', practice: 'MongoDB schema for the capstone.', check: 'Schema review' },
    { t: 'Scaling basics', topics: 'Vertical and horizontal scaling; load balancers; stateless servers; replicas for reads.', practice: 'Scaling sketch for the capstone.', check: 'Design exercise' },
    { t: 'Caching and CDN', topics: 'Why caching works; Redis basics; cache-aside and expiry; CDNs for static files.', practice: 'Add a cache to the design.', check: 'Lab sign-off' },
    { t: 'Design document; mid-sem', topics: 'Writing a design document: requirements, diagram, data, APIs; mid-semester design test.', practice: 'Capstone design document v1.', check: 'Design test; design doc v1' },
    { t: 'Queues and background jobs', topics: 'Why queues help; producers and consumers; background jobs for emails and reports; Amazon SQS as an example.', practice: 'Background job in the design.', check: 'Design exercise' },
    { t: 'Reliability and security basics', topics: 'Backups and replicas; HTTPS; sessions vs JWT; OWASP top risks in plain terms; logging and monitoring basics.', practice: 'Security checklist for the capstone.', check: 'Security review' },
    { t: 'OOP and design patterns', topics: 'Classes and objects for design; SOLID in simple terms; UML class diagrams; Singleton, Factory, Observer and Strategy.', practice: 'Class diagram for a small system.', check: 'Lab sign-off' },
    { t: 'Low-level design questions', topics: 'Parking lot and library management systems: classes, relationships and code skeletons.', practice: 'Two timed low-level designs.', check: 'Capstone milestone 2: design doc v2' },
    { t: 'Case studies I', topics: 'URL shortener and Pastebin: requirements, APIs, data model, scaling.', practice: 'Two timed case designs.', check: 'Mock design interview 1' },
    { t: 'Case studies II', topics: 'Chat application and e-commerce cart and checkout; Instagram-style photo sharing as a walkthrough.', practice: 'Case design with review.', check: 'Mock interview 2' },
    { t: 'Design presentations', topics: 'Teams present the capstone design and answer questions from the panel.', practice: 'Presentation rehearsal.', check: 'Design presentation' },
    { t: 'Mock interviews; end-term', topics: 'One-to-one design interviews at entry level; review of common mistakes; end-term.', practice: 'Personal gap plan.', check: 'Mock interviews; end-term' },
  ],
};

// AI Literacy: weeks 3–12, 10 sessions of 2 h. Same timing as Tier 1, gentler pace and more guided practice.
const aiLit = {
  id: 'ailit',
  name: 'AI Literacy: AI-assisted coding and prompt engineering',
  programs: 'All three programs, 20 h each: 10 sessions of 2 h.',
  outcome: 'Use AI assistants to learn concepts, understand and debug code, and write tests, while checking the output and following the rules on when AI is not allowed.',
  rhythm: [
    'Runs in weeks 3–12, one 2-hour session a week.',
    'Every session is guided and hands-on: the trainer demonstrates, then students repeat the steps on their own semester project.',
    'AI tools are not allowed in DSA contests, mock tests or the diagnostic. The module teaches when not to use AI as clearly as how to use it.',
  ],
  weeks: [
    { w: 3, t: 'What AI assistants are', block: 'Block 1 (2 h)', topics: 'What an AI assistant does; why it can be wrong; privacy and academic integrity rules for AI use.', practice: 'Ask two assistants the same questions and note the mistakes.', check: 'Mistake log' },
    { w: 4, t: 'Writing good prompts I', block: 'Block 2 (4 h)', topics: 'A simple prompt formula: role, context, task, format; giving examples.', practice: 'Improve five weak prompts.', check: 'Prompt exercise' },
    { w: 5, t: 'Writing good prompts II', block: 'Block 2', topics: 'Asking step by step; asking for tables and lists; refining a prompt; saving prompts that work.', practice: 'A personal prompt sheet for studying.', check: 'Prompt sheet submitted' },
    { w: 6, t: 'AI for learning to code', block: 'Block 3 (6 h)', topics: 'Using ChatGPT, Claude, Copilot or Gemini to explain a concept, give practice questions and quiz you.', practice: 'Learn one new topic with AI and take its quiz.', check: 'Lab sign-off' },
    { w: 7, t: 'AI for understanding code', block: 'Block 3', topics: 'Asking AI to explain code line by line, explain an error message and suggest a fix.', practice: 'Fix three bugs with AI help; keep a prompt log.', check: 'Prompt log' },
    { w: 8, t: 'AI for writing code and tests', block: 'Block 3', topics: 'Generating a small function from a clear description; asking for test cases and a README.', practice: 'Tests and README for the semester project.', check: 'Lab sign-off' },
    { w: 9, t: 'Checking AI answers', block: 'Block 4 (4 h)', topics: 'Running and testing AI code before using it; spotting made-up functions; comparing with documentation.', practice: 'Find the mistakes in five AI answers.', check: 'Review exercise' },
    { w: 10, t: 'Safe use of AI', block: 'Block 4', topics: 'Never paste passwords or keys; insecure code AI may suggest; copying and licences; checking an AI-written API route.', practice: 'Checklist review of an AI-written route.', check: 'Checklist submitted' },
    { w: 11, t: 'Program application', block: 'Block 5 (2 h)', topics: 'CSE 4th: Express routes and shell scripts. CSE AIML 4th: pandas cleaning and ML notebooks. CSE 6th: React components and interview preparation.', practice: 'Program-specific lab on the semester project.', check: 'Lab sign-off' },
    { w: 12, t: 'Assessed task', block: 'Block 6 (2 h)', topics: 'Build one small project feature with AI help; submit the code with the prompt log; short viva on what you checked.', practice: 'Assessed task.', check: 'Graded task' },
  ],
};

const programs = [
  {
    id: 'cse4', name: 'CSE 4th semester', lecture: '2-hour lectures', perWeek: '11 lectures a week (12 in weeks 13–16), 22–24 h', total: '380 h including AI Literacy',
    courses: [dsa4, backend4, linux4], cols: ['DSA (5)', 'Backend (3–4)', 'Linux (3)'],
    phases: ['Diagnose and set up', 'Core build', 'Consolidate'],
    checks: ['Diagnostic; practice groups formed', 'Contest 1; exercise set', 'AI Literacy starts; Linux lab sign-off', 'Linux lab test; HTTP quiz', 'Express mini-task', 'Project use case chosen', 'MongoDB quiz', 'Mid-sem re-test and practical; milestone 1', 'SQL query test', 'SQL drill; automation script due', 'Auth demo', 'Milestone 2; AI Literacy assessed task', 'API live on the Linux VM', 'API live on AWS; troubleshooting lab', 'Practice test 1; tests passing', 'End-term; project demo and viva'],
  },
  {
    id: 'aiml4', name: 'CSE AIML 4th semester', lecture: '2-hour lectures', perWeek: '14 lectures a week (15 in weeks 13–16), 28–30 h', total: '476 h including AI Literacy',
    courses: [dsa4, backend4, linux4, ml4], cols: ['DSA (5)', 'Backend (3–4)', 'Linux (3)', 'ML (3)'],
    phases: ['Diagnose and set up', 'Core build', 'Consolidate'],
    checks: ['Diagnostic; practice groups formed', 'Contest 1; NumPy lab', 'AI Literacy starts; pandas lab', 'Linux lab test; EDA notebook', 'Statistics and SQL quiz', 'First regression model', 'Mini-project 1; MongoDB quiz', 'Mid-sem re-test and ML test; milestone 1', 'SQL query test', 'SQL drill; automation script due', 'Auth demo; segmentation lab', 'Milestone 2; model comparison; AI Literacy task', 'API live on the Linux VM', 'Model in a simple app; API on AWS', 'Practice test 1; ML report', 'End-term; project and ML demos'],
  },
  {
    id: 'cse6', name: 'CSE 6th semester', lecture: '2-hour lectures', perWeek: '10 lectures a week, 20 h', total: '340 h including AI Literacy',
    courses: [advdsa6, mern6, asd6], cols: ['Advanced DSA (4)', 'Full Stack (3)', 'System Design (3)'],
    phases: ['Diagnose and set up', 'Core build', 'Interview sprint'],
    checks: ['Diagnostic; capstone teams', 'Contest 1; API design review', 'AI Literacy starts; ER diagram review', 'Frontend skeleton demo', 'Contest 4; schema review', 'API demo; scaling exercise', 'End-to-end flow working', 'Mid-sem re-test and design test; capstone milestone 1', 'Auth demo', 'Feature demo; security review', 'Tests in CI', 'Capstone deployed on AWS; design doc v2; AI Literacy task', 'Services mock OA 1; mock design interview 1', 'Services mock OA 2; release candidate', 'Mock interviews; demo day; design presentation', 'End-term; portfolio; design mock interviews'],
  },
];

module.exports = { programs, aiLit, courses4: [dsa4, backend4, linux4, ml4], courses6: [advdsa6, mern6, asd6] };
