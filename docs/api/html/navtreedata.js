/*
 @licstart  The following is the entire license notice for the JavaScript code in this file.

 The MIT License (MIT)

 Copyright (C) 1997-2020 by Dimitri van Heesch

 Permission is hereby granted, free of charge, to any person obtaining a copy of this software
 and associated documentation files (the "Software"), to deal in the Software without restriction,
 including without limitation the rights to use, copy, modify, merge, publish, distribute,
 sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in all copies or
 substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
 BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
 DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

 @licend  The above is the entire license notice for the JavaScript code in this file
*/
var NAVTREE =
[
  [ "DSY02 Credit System", "index.html", [
    [ "Game Store Credit System", "md__r_e_a_d_m_e.html", [
      [ "Project Overview", "md__r_e_a_d_m_e.html#autotoc_md1", null ],
      [ "Development", "md__r_e_a_d_m_e.html#autotoc_md2", null ],
      [ "Repository structure", "md__r_e_a_d_m_e.html#autotoc_md3", null ],
      [ "Using the app", "md__r_e_a_d_m_e.html#autotoc_md4", [
        [ "Manager analytics", "md__r_e_a_d_m_e.html#autotoc_md5", null ]
      ] ],
      [ "API documentation", "md__r_e_a_d_m_e.html#autotoc_md6", [
        [ "Transaction history", "md__r_e_a_d_m_e.html#autotoc_md7", null ]
      ] ]
    ] ],
    [ "Firebase setup and manager controls (Spark / no billing)", "md_docs_2backend_2firebase.html", [
      [ "Update the existing demo", "md_docs_2backend_2firebase.html#autotoc_md9", null ],
      [ "Set up a new sponsor-owned project", "md_docs_2backend_2firebase.html#autotoc_md10", null ],
      [ "Everyday management inside the app", "md_docs_2backend_2firebase.html#autotoc_md11", null ],
      [ "Spark limitations and account recovery", "md_docs_2backend_2firebase.html#autotoc_md12", null ],
      [ "Optional demo records", "md_docs_2backend_2firebase.html#autotoc_md13", null ],
      [ "Verification", "md_docs_2backend_2firebase.html#autotoc_md14", null ],
      [ "Troubleshooting", "md_docs_2backend_2firebase.html#autotoc_md15", null ]
    ] ],
    [ "Linting and code checks", "md_docs_2development_2linting.html", [
      [ "Commands", "md_docs_2development_2linting.html#autotoc_md20", null ],
      [ "Configuration", "md_docs_2development_2linting.html#autotoc_md21", null ],
      [ "What was wrong with the previous setup", "md_docs_2development_2linting.html#autotoc_md22", null ]
    ] ],
    [ "Functional Requirements — Game Store Credit System", "md_docs_2development_2requirements.html", [
      [ "1. Purpose and status", "md_docs_2development_2requirements.html#autotoc_md24", null ],
      [ "2. Users and terms", "md_docs_2development_2requirements.html#autotoc_md25", null ],
      [ "3. Staff access, stores, and navigation", "md_docs_2development_2requirements.html#autotoc_md26", [
        [ "FR-01 — Select an active store", "md_docs_2development_2requirements.html#autotoc_md27", null ],
        [ "FR-02 — Authenticate staff", "md_docs_2development_2requirements.html#autotoc_md28", null ],
        [ "FR-03 — Restrict manager access", "md_docs_2development_2requirements.html#autotoc_md29", null ],
        [ "FR-04 — Sign out and navigate", "md_docs_2development_2requirements.html#autotoc_md30", null ]
      ] ],
      [ "4. Customer accounts", "md_docs_2development_2requirements.html#autotoc_md31", [
        [ "FR-05 — Search for customers", "md_docs_2development_2requirements.html#autotoc_md32", null ],
        [ "FR-06 — Create a customer", "md_docs_2development_2requirements.html#autotoc_md33", null ],
        [ "FR-07 — Display account and balance", "md_docs_2development_2requirements.html#autotoc_md34", null ]
      ] ],
      [ "5. Trade entry and credit processing", "md_docs_2development_2requirements.html#autotoc_md35", [
        [ "FR-08 — Capture trade details", "md_docs_2development_2requirements.html#autotoc_md36", null ],
        [ "FR-09 — Show categories", "md_docs_2development_2requirements.html#autotoc_md37", null ],
        [ "FR-10 — Validate amounts", "md_docs_2development_2requirements.html#autotoc_md38", null ],
        [ "FR-11 — Issue credit", "md_docs_2development_2requirements.html#autotoc_md39", null ],
        [ "FR-12 — Redeem credit", "md_docs_2development_2requirements.html#autotoc_md40", null ],
        [ "FR-13 — Clear, retry, and retain records", "md_docs_2development_2requirements.html#autotoc_md41", null ]
      ] ],
      [ "6. Manager activity and reporting", "md_docs_2development_2requirements.html#autotoc_md42", [
        [ "FR-14 — Show the manager overview", "md_docs_2development_2requirements.html#autotoc_md43", null ],
        [ "FR-15 — Show direction and receipts", "md_docs_2development_2requirements.html#autotoc_md44", null ],
        [ "FR-16 — Browse history", "md_docs_2development_2requirements.html#autotoc_md45", null ],
        [ "FR-17 — Analyze credit activity", "md_docs_2development_2requirements.html#autotoc_md46", null ]
      ] ],
      [ "7. Management and catalog", "md_docs_2development_2requirements.html#autotoc_md47", [
        [ "FR-18 — Manage staff", "md_docs_2development_2requirements.html#autotoc_md48", null ],
        [ "FR-19 — Manage categories and stores", "md_docs_2development_2requirements.html#autotoc_md49", null ],
        [ "FR-20 — Show store and employee context in the banner", "md_docs_2development_2requirements.html#autotoc_md50", null ],
        [ "FR-21 — Keep trade categories broad", "md_docs_2development_2requirements.html#autotoc_md51", null ],
        [ "FR-22 — Show useful transaction dates in the overview", "md_docs_2development_2requirements.html#autotoc_md52", null ],
        [ "FR-23 — Search available categories", "md_docs_2development_2requirements.html#autotoc_md53", null ]
      ] ],
      [ "8. Current boundaries and open decisions", "md_docs_2development_2requirements.html#autotoc_md54", null ],
      [ "9. Closed-issue traceability", "md_docs_2development_2requirements.html#autotoc_md55", null ],
      [ "10. Source references", "md_docs_2development_2requirements.html#autotoc_md56", null ]
    ] ],
    [ "Files", "files.html", [
      [ "File List", "files.html", "files_dup" ],
      [ "File Members", "globals.html", [
        [ "All", "globals.html", null ],
        [ "Functions", "globals_func.html", null ],
        [ "Variables", "globals_vars.html", null ]
      ] ]
    ] ]
  ] ]
];

var NAVTREEINDEX =
[
"_amount_input_8tsx.html"
];

const SYNCONMSG = 'click to disable panel synchronization';
const SYNCOFFMSG = 'click to enable panel synchronization';
const LISTOFALLMEMBERS = 'List of all members';