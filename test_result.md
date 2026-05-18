#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Build idleGPUrent — a decentralized GPU rental & AI cloud marketplace (Vast.ai inspired).
  Next.js 15 App Router + MongoDB (instead of Prisma/SQLite per environment constraint).
  Stripe subscription billing (Starter $49, Professional $199, Enterprise $599).
  Auth with admin (admin@idlegpurent.com / @Abc123456) and user roles via JWT cookies.
  GPU marketplace with seeded H100/A100/RTX4090 listings, filters, rental flow.
  Dashboard with charts, admin panel with platform stats, billing success/cancel pages.

backend:
  - task: "Authentication (signup, login, me, logout) with JWT cookies + bcrypt"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/auth/signup, POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout. Admin seeded: admin@idlegpurent.com/@Abc123456. Demo user: demo@idlegpurent.com/demo1234. JWT in HttpOnly cookie via Set-Cookie header."
      - working: true
        agent: "testing"
        comment: "✅ All 6 auth tests passed: signup creates user with token+cookie, admin login returns role:admin, demo login returns role:user, /me retrieves user with token, logout clears cookie, bad password returns 401."

  - task: "GPU marketplace listings (filter, sort, stats, detail)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "GET /api/gpus with query params model, location, minVram, maxPrice, verified, sort, order. GET /api/gpus/stats and GET /api/gpus/:id. Seeds 60 GPU listings (H100, A100, RTX 4090, L40S, etc) on first DB connect. Verified working via curl returning 60 listings."
      - working: true
        agent: "testing"
        comment: "✅ All 6 marketplace tests passed: /gpus returns 60 listings, model filter (12 H100s), location filter (8 US-East), multi-filter+sort (19 listings with minVram≥40, maxPrice≤2, verified, sorted by teraflops desc), /gpus/stats returns total/verified/byModel, /gpus/:id returns single listing."

  - task: "GPU rental flow (create, list, stop)"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/rentals creates a rental with SSH IP/port. GET /api/rentals lists for current user (admin sees all). POST /api/rentals/:id/stop changes status to stopped. Requires auth."
      - working: true
        agent: "testing"
        comment: "✅ All 5 rental tests passed: POST /rentals without auth returns 401, POST /rentals with auth creates rental with SSH details (IP:port) and totalCost, GET /rentals as user returns own rentals, GET /rentals as admin returns all rentals, POST /rentals/:id/stop successfully stops rental."

  - task: "Stripe checkout session + session retrieval"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST /api/stripe/checkout creates Stripe Checkout session in subscription mode using price_data inline (no preconfigured Price IDs needed). 3 plans: starter/professional/enterprise. GET /api/stripe/session?session_id=... retrieves and updates user subscription. Test keys configured in .env."
      - working: true
        agent: "testing"
        comment: "✅ All 3 Stripe tests passed: POST /stripe/checkout without auth returns 401, POST /stripe/checkout with invalid planId returns 400, POST /stripe/checkout with valid planId (professional) returns valid Stripe checkout URL (https://checkout.stripe.com/...)."

  - task: "Admin stats and user listing endpoints"
    implemented: true
    working: true
    file: "app/api/[[...path]]/route.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET /api/admin/stats returns users, listings, rentals, revenue, active subscriptions. GET /api/admin/users returns all users. Restricted to role=admin via JWT."
      - working: true
        agent: "testing"
        comment: "✅ All 3 admin tests passed: GET /admin/stats as regular user returns 403, GET /admin/stats as admin returns platform stats (users, rentals, listings, revenue, subscriptions), GET /admin/users as admin returns all users without password fields."

frontend:
  - task: "Landing page with Vast.ai-style hero, marketplace preview, features, pricing, testimonials, FAQ"
    implemented: true
    working: true
    file: "app/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Verified visually — premium light theme with blue/cyan gradients, floating GPU marketplace card showing live listings, trust strip, 9 feature tiles, GPU showcase, 3 pricing cards, testimonials, FAQ accordion, CTA section."

  - task: "GPU Marketplace browse + filter + rent modal"
    implemented: true
    working: true
    file: "app/marketplace/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Verified visually rendering 60 GPU listings with filters sidebar (model search, location, min VRAM slider, max price slider, verified toggle, sort). Rent modal opens on click with duration slider and total cost calc."

  - task: "Login / Signup pages"
    implemented: true
    working: "NA"
    file: "app/login/page.js, app/signup/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Login page with demo-fill buttons (admin/user). Signup page with split-screen marketing on left."

  - task: "Pricing page with Stripe checkout"
    implemented: true
    working: "NA"
    file: "app/pricing/page.js"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "3 plan cards triggering /api/stripe/checkout and redirecting to Stripe URL."

  - task: "User Dashboard + Admin Dashboard"
    implemented: true
    working: "NA"
    file: "app/dashboard/page.js, app/admin/page.js"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Dashboard with stats cards, area + bar charts (Recharts), rental table with SSH command displayed. Admin with platform stats, revenue line chart, GPU mix pie chart, user table."

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 1
  run_ui: false

test_plan:
  current_focus:
    - "Authentication (signup, login, me, logout) with JWT cookies + bcrypt"
    - "GPU marketplace listings (filter, sort, stats, detail)"
    - "GPU rental flow (create, list, stop)"
    - "Stripe checkout session + session retrieval"
    - "Admin stats and user listing endpoints"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: |
      Initial MVP complete. Please test all backend endpoints in test_plan.current_focus.
      Base URL: NEXT_PUBLIC_BASE_URL + /api (also available at http://localhost:3000/api).
      
      Admin credentials: admin@idlegpurent.com / @Abc123456
      Demo user: demo@idlegpurent.com / demo1234
      
      Auth uses JWT in 'token' cookie (Set-Cookie header). Forward cookies between calls.
      
      For Stripe: just verify /api/stripe/checkout returns a valid stripe URL. Don't actually
      complete a payment — Stripe test keys are configured and live.
      
      For rentals: pick any listing id from /api/gpus and try /api/rentals POST with auth cookie.
  - agent: "testing"
    message: |
      ✅ Backend testing complete - ALL 23 TESTS PASSED (100% success rate)
      
      Test Results Summary:
      • Authentication (6/6): signup, admin login, demo login, /me, logout, bad password rejection
      • GPU Marketplace (6/6): list 60 GPUs, model filter, location filter, multi-filter+sort, stats, single listing
      • Rentals (5/5): auth required, create with SSH details, list (user/admin), stop rental
      • Stripe (3/3): auth required, invalid plan rejection, valid checkout URL generation
      • Admin (3/3): user forbidden, admin stats, admin users list (no password leak)
      
      All endpoints working correctly with proper authentication, authorization, filtering, and data validation.
      Test file: /app/backend_test.py
