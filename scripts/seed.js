/* eslint-disable @typescript-eslint/no-require-imports */
const mongoose = require("mongoose");

// Seed data for GATE CS courses
const GATE_COURSES = [
  {
    title: "Data Structures & Algorithms",
    description:
      "Arrays, linked lists, trees, graphs, sorting, searching, dynamic programming, and greedy algorithms.",
    slug: "data-structures-algorithms",
    isPublished: true,
    order: 0,
    sections: [
      {
        title: "Arrays & Strings",
        lectures: [
          { title: "Introduction to Arrays", type: "markdown", markdownContent: "# Arrays\n\nAn array is a collection of items stored at contiguous memory locations.\n\n## Key Operations\n- **Access**: O(1)\n- **Search**: O(n)\n- **Insert**: O(n)\n- **Delete**: O(n)\n\n## Types\n1. One-dimensional\n2. Multi-dimensional\n3. Dynamic arrays" },
          { title: "String Algorithms", type: "markdown", markdownContent: "# String Algorithms\n\n## Pattern Matching\n- Naive approach: O(mn)\n- KMP Algorithm: O(m+n)\n- Rabin-Karp: O(m+n) average\n\n## Important Concepts\n- Palindromes\n- Anagrams\n- Substring problems" },
        ],
      },
      {
        title: "Trees & Graphs",
        lectures: [
          { title: "Binary Trees", type: "markdown", markdownContent: "# Binary Trees\n\n## Properties\n- Max nodes at level l = 2^l\n- Max nodes of height h = 2^(h+1) - 1\n\n## Traversals\n1. **Inorder** (Left, Root, Right)\n2. **Preorder** (Root, Left, Right)\n3. **Postorder** (Left, Right, Root)\n4. **Level Order** (BFS)" },
          { title: "Graph Traversals - BFS & DFS", type: "markdown", markdownContent: "# Graph Traversals\n\n## BFS (Breadth-First Search)\n- Uses queue\n- Time: O(V+E)\n- Finds shortest path in unweighted graphs\n\n## DFS (Depth-First Search)\n- Uses stack/recursion\n- Time: O(V+E)\n- Useful for topological sort, cycle detection" },
        ],
      },
    ],
  },
  {
    title: "Operating Systems",
    description:
      "Process management, memory management, file systems, deadlocks, CPU scheduling, and synchronization.",
    slug: "operating-systems",
    isPublished: true,
    order: 1,
    sections: [
      {
        title: "Process Management",
        lectures: [
          { title: "Processes and Threads", type: "markdown", markdownContent: "# Processes & Threads\n\n## Process\nA program in execution. Has its own address space.\n\n## Thread\nA lightweight process. Shares address space with other threads in the same process.\n\n## Process States\n1. New\n2. Ready\n3. Running\n4. Waiting\n5. Terminated" },
          { title: "CPU Scheduling", type: "markdown", markdownContent: "# CPU Scheduling\n\n## Algorithms\n- **FCFS**: First Come First Served\n- **SJF**: Shortest Job First\n- **SRTF**: Shortest Remaining Time First\n- **Round Robin**: Time quantum based\n- **Priority Scheduling**\n\n## Metrics\n- Turnaround time\n- Waiting time\n- Response time" },
        ],
      },
      {
        title: "Memory Management",
        lectures: [
          { title: "Paging & Segmentation", type: "markdown", markdownContent: "# Paging\n\n## Virtual Memory\nLogical address → Physical address translation\n\n## Page Table\nMaps page numbers to frame numbers\n\n## TLB\nTranslation Lookaside Buffer - cache for page table entries\n\n## Page Replacement\n- FIFO\n- LRU\n- Optimal" },
        ],
      },
    ],
  },
  {
    title: "Database Management Systems",
    description:
      "ER model, relational algebra, SQL, normalization, transactions, concurrency control.",
    slug: "database-management-systems",
    isPublished: true,
    order: 2,
    sections: [
      {
        title: "Relational Model",
        lectures: [
          { title: "ER Diagrams", type: "markdown", markdownContent: "# ER Model\n\n## Components\n- **Entity**: Object in the real world\n- **Attribute**: Property of an entity\n- **Relationship**: Association between entities\n\n## Cardinality\n- One-to-One\n- One-to-Many\n- Many-to-Many\n\n## Participation\n- Total vs Partial" },
          { title: "Normalization", type: "markdown", markdownContent: "# Normalization\n\n## Normal Forms\n1. **1NF**: Atomic values, no repeating groups\n2. **2NF**: 1NF + no partial dependency\n3. **3NF**: 2NF + no transitive dependency\n4. **BCNF**: Every determinant is a candidate key\n\n## Functional Dependencies\n- Armstrong's axioms\n- Closure of attributes\n- Canonical cover" },
        ],
      },
    ],
  },
  {
    title: "Computer Networks",
    description:
      "OSI/TCP-IP models, protocols, routing, subnetting, application layer protocols.",
    slug: "computer-networks",
    isPublished: true,
    order: 3,
    sections: [
      {
        title: "Network Layers",
        lectures: [
          { title: "OSI vs TCP/IP Model", type: "markdown", markdownContent: "# Network Models\n\n## OSI Model (7 Layers)\n1. Physical\n2. Data Link\n3. Network\n4. Transport\n5. Session\n6. Presentation\n7. Application\n\n## TCP/IP Model (4 Layers)\n1. Network Access\n2. Internet\n3. Transport\n4. Application" },
        ],
      },
    ],
  },
  {
    title: "Theory of Computation",
    description:
      "Regular languages, context-free grammars, Turing machines, decidability, complexity.",
    slug: "theory-of-computation",
    isPublished: true,
    order: 4,
    sections: [
      {
        title: "Automata Theory",
        lectures: [
          { title: "Finite Automata", type: "markdown", markdownContent: "# Finite Automata\n\n## DFA\n- Deterministic\n- One transition per symbol per state\n- No ε-transitions\n\n## NFA\n- Non-deterministic\n- Multiple transitions possible\n- ε-transitions allowed\n\n## Equivalence\nDFA ≡ NFA in terms of language recognition power." },
        ],
      },
    ],
  },
  {
    title: "Digital Logic & Computer Organization",
    description:
      "Boolean algebra, combinational circuits, sequential circuits, pipelining, cache memory.",
    slug: "digital-logic-computer-org",
    isPublished: true,
    order: 5,
  },
  {
    title: "Compiler Design",
    description:
      "Lexical analysis, parsing, syntax-directed translation, intermediate code, optimization.",
    slug: "compiler-design",
    isPublished: true,
    order: 6,
  },
  {
    title: "Discrete Mathematics",
    description:
      "Propositional logic, predicate logic, sets, relations, functions, graph theory, combinatorics.",
    slug: "discrete-mathematics",
    isPublished: true,
    order: 7,
  },
  {
    title: "Engineering Mathematics",
    description:
      "Linear algebra, calculus, probability, statistics for GATE CS.",
    slug: "engineering-mathematics",
    isPublished: true,
    order: 8,
  },
  {
    title: "General Aptitude",
    description:
      "Verbal ability, numerical ability, and reasoning for GATE.",
    slug: "general-aptitude",
    isPublished: true,
    order: 9,
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI not set. Create a .env.local file.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const db = mongoose.connection.db;

  // Clear existing data
  const collections = ["courses", "sections", "lectures"];
  for (const col of collections) {
    try {
      await db.collection(col).drop();
    } catch {
      // Collection might not exist
    }
  }

  for (const courseData of GATE_COURSES) {
    const { sections, ...courseFields } = courseData;

    // Create course
    const courseResult = await db.collection("courses").insertOne({
      ...courseFields,
      thumbnail: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const courseId = courseResult.insertedId;
    console.log(`Created course: ${courseFields.title}`);

    if (sections) {
      for (let si = 0; si < sections.length; si++) {
        const sectionData = sections[si];

        // Create section
        const sectionResult = await db.collection("sections").insertOne({
          courseId,
          title: sectionData.title,
          order: si,
          createdAt: new Date(),
        });
        const sectionId = sectionResult.insertedId;

        if (sectionData.lectures) {
          for (let li = 0; li < sectionData.lectures.length; li++) {
            const lecture = sectionData.lectures[li];
            await db.collection("lectures").insertOne({
              sectionId,
              courseId,
              title: lecture.title,
              type: lecture.type,
              youtubeUrl: lecture.youtubeUrl || "",
              markdownContent: lecture.markdownContent || "",
              order: li,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }
        }

        console.log(`  Section: ${sectionData.title} (${sectionData.lectures?.length || 0} lectures)`);
      }
    }
  }

  console.log("\n✅ Seed complete! Created 10 GATE CS courses.");
  await mongoose.disconnect();
}

seed().catch(console.error);
