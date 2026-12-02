import Auth from "./Auth";
import { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [boards, setBoards] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);

  const [selectedBoard, setSelectedBoard] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");

  const [authMode, setAuthMode] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(
      JSON.parse(localStorage.getItem("user") || "null")
  );

  useEffect(() => {
    async function fetchCatalogue() {
      try {
        const [boardRes, classRes, subjectRes, chapterRes] =
          await Promise.all([
            fetch("http://localhost:5000/api/boards"),
            fetch("http://localhost:5000/api/classes"),
            fetch("http://localhost:5000/api/subjects"),
            fetch("http://localhost:5000/api/chapters"),
          ]);

        if (
          !boardRes.ok ||
          !classRes.ok ||
          !subjectRes.ok ||
          !chapterRes.ok
        ) {
          throw new Error("Unable to load catalogue.");
        }

        const boardData = await boardRes.json();
        const classData = await classRes.json();
        const subjectData = await subjectRes.json();
        const chapterData = await chapterRes.json();

        const getList = (data, key) => {
          if (Array.isArray(data)) return data;
          if (Array.isArray(data.data)) return data.data;
          if (Array.isArray(data[key])) return data[key];
          return [];
        };

        setBoards(getList(boardData, "boards"));
        setClasses(getList(classData, "classes"));
        setSubjects(getList(subjectData, "subjects"));
        setChapters(getList(chapterData, "chapters"));
      } catch (error) {
        setCatalogError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCatalogue();
  }, []);

  const filteredChapters = chapters
    .filter((item) => {
      const search = searchTerm.trim().toLowerCase();
      if (search.length === 1) {
        return false;
      }
      const subject = subjects.find(
        (s) => String(s.id) === String(item.subjectId)
      );
      const matchesSearch =
        !search ||
        item.name?.toLowerCase().includes(search) ||
        subject?.name?.toLowerCase().includes(search);

      const matchesSubject =
        search.length >= 2 ? true : String(item.subjectId) === selectedSubject;

      return matchesSearch && matchesSubject;
    })
    .sort((a, b) => a.chapterNumber - b.chapterNumber);

  const currentSubject = subjects.find(
    (item) => String(item.id) === selectedSubject
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <a href="#" className="text-2xl font-bold text-indigo-600">
            EduStore
          </a>

          <div className="hidden md:flex items-center gap-8">
            <a href="#" className="hover:text-indigo-600 transition">
              Home
            </a>
            <a href="#courses" className="hover:text-indigo-600 transition">
              Courses
            </a>
            <a href="#features" className="hover:text-indigo-600 transition">
              Features
            </a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {loggedInUser ? (
              <>
                <span className="text-gray-700 font-medium">
                  Hi, {loggedInUser.name}
                </span>

                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    setLoggedInUser(null);
                  }}
                  className="border border-gray-200 px-5 py-2 rounded-lg hover:bg-gray-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-5 py-2 text-indigo-600 font-medium hover:text-indigo-800"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden text-2xl"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden flex flex-col gap-4 px-6 pb-4">
            <a href="#" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#courses" onClick={() => setMenuOpen(false)}>Courses</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>

            {loggedInUser ? (
              <>
                <p className="text-gray-700 font-medium">
                  Hi, {loggedInUser.name}
                </p>

                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    setLoggedInUser(null);
                    setMenuOpen(false);
                  }}
                  className="text-indigo-600 text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-indigo-600 text-left"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="text-indigo-600 text-left"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">

        <div>
          <p className="text-indigo-600 font-semibold mb-4 tracking-wide">
            YOUR LEARNING JOURNEY STARTS HERE
          </p>

          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Learn Smarter.
            <span className="text-indigo-600"> Achieve More.</span>
          </h2>

          <p className="text-gray-600 mt-6 text-lg leading-relaxed">
            Access quality study notes, chapter-wise learning
            materials and affordable learning plans designed
            to help students succeed.
          </p>

          <div className="flex gap-4 mt-8 flex-wrap">
            <a
              href="#courses"
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition"
            >
              Explore Courses →
            </a>

            <a
              href="#features"
              className="border border-gray-300 px-6 py-3 rounded-xl hover:bg-white transition"
            >
              Learn More
            </a>
          </div>

          <div className="flex gap-8 mt-10 flex-wrap">
            <div>
              <h3 className="text-2xl font-bold">Quality</h3>
              <p className="text-gray-500">Study Materials</p>
            </div>

            <div>
              <h3 className="text-2xl font-bold">Flexible</h3>
              <p className="text-gray-500">Learning Plans</p>
            </div>

            <div>
              <h3 className="text-2xl font-bold">Easy</h3>
              <p className="text-gray-500">Access</p>
            </div>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-indigo-100 rounded-3xl p-8 md:p-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">

            <div className="bg-indigo-600 rounded-xl p-6 text-white">
              <p className="text-indigo-100">Featured Learning</p>

              <h3 className="text-3xl font-bold mt-2">
                Study. Practice. Grow.
              </h3>

              <p className="mt-3 text-indigo-100">
                Everything you need for your learning journey.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-50 rounded-xl p-5">
                <div className="text-3xl">📚</div>
                <h4 className="font-semibold mt-3">Study Notes</h4>
                <p className="text-sm text-gray-500 mt-1">
                  Chapter-wise notes
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-5">
                <div className="text-3xl">🎓</div>
                <h4 className="font-semibold mt-3">Learning Plans</h4>
                <p className="text-sm text-gray-500 mt-1">
                  Flexible access
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-5">
                <div className="text-3xl">📖</div>
                <h4 className="font-semibold mt-3">Free Samples</h4>
                <p className="text-sm text-gray-500 mt-1">
                  Explore before buying
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-5">
                <div className="text-3xl">🔒</div>
                <h4 className="font-semibold mt-3">My Library</h4>
                <p className="text-sm text-gray-500 mt-1">
                  Your purchased content
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-12">
            <p className="text-indigo-600 font-semibold">
              WHY EDUSTORE?
            </p>

            <h2 className="text-3xl font-bold mt-3">
              A Better Way to Learn
            </h2>

            <p className="text-gray-500 mt-4">
              Learning resources organized to make studying easier.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">

            <div className="border border-gray-200 p-8 rounded-2xl hover:shadow-lg transition">
              <div className="text-4xl">📝</div>

              <h3 className="text-xl font-bold mt-4">
                Quality Notes
              </h3>

              <p className="text-gray-600 mt-3">
                Access organized notes and learning materials
                for individual chapters.
              </p>
            </div>

            <div className="border border-gray-200 p-8 rounded-2xl hover:shadow-lg transition">
              <div className="text-4xl">🗂️</div>

              <h3 className="text-xl font-bold mt-4">
                Structured Learning
              </h3>

              <p className="text-gray-600 mt-3">
                Explore content organized by board, class,
                subject and chapter.
              </p>
            </div>

            <div className="border border-gray-200 p-8 rounded-2xl hover:shadow-lg transition">
              <div className="text-4xl">♾️</div>

              <h3 className="text-xl font-bold mt-4">
                Flexible Access
              </h3>

              <p className="text-gray-600 mt-3">
                Choose chapter notes, subject packs and
                learning passes.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section id="courses" className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">

          {/* Heading */}
          <div className="mb-10">
            <p className="text-indigo-600 font-semibold tracking-wide">
              LEARNING RESOURCES
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mt-2">
              Explore Study Materials
            </h2>

            <p className="text-gray-500 mt-3">
              Find the right notes for your learning journey.
            </p>
          </div>

          {/* Selection Panel */}
          <div className="max-w-2xl mx-auto mb-10 text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
              Find Your Learning Content
            </h3>
             
            <p className="text-gray-500 mb-6">
              Search for your favourite subjects and chapters
            </p>

            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
                🔍
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="What do you want to learn today?"
                className="w-full pl-14 pr-5 py-4 rounded-2xl border border-slate-200 bg-white shadow-md text-slate-800 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
              />
            </div>
          </div>
          <div className="mb-5">
            <h3 className="text-xl md:text-2xl font-bold text-slate-800">
              Explore by Category
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Choose your board, class and subject to explore learning materials.
            </p>
          </div>
          {loading ? (
            <p className="text-gray-500">Loading catalogue...</p>
          ) : catalogError ? (
            <div className="text-red-600 bg-red-50 rounded-xl p-4">
              {catalogError}
            </div>
          ) : (
            <>
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-lg">

                <div className="grid md:grid-cols-3 gap-5">

                  {/* Board */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Select Board
                    </label>

                    <select
                      value={selectedBoard}
                      onChange={(e) => {
                        setSelectedBoard(e.target.value);
                        setSelectedClass("");
                        setSelectedSubject("");
                      }}
                      className="w-full mt-1 border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50 text-slate-700 font-medium shadow-sm hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 cursor-pointer"
                    >
                      <option value="">Choose Board</option>

                      {boards.map((board) => (
                        <option key={board.id} value={board.id}>
                          {board.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Class */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Select Class
                    </label>

                    <select
                      value={selectedClass}
                      onChange={(e) => {
                        setSelectedClass(e.target.value);
                        setSelectedSubject("");
                      }}
                      disabled={!selectedBoard}
                      className="w-full mt-1 border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50 text-slate-700 font-medium shadow-sm hover:border-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 cursor-pointer"
                    >
                      <option value="">Choose Class</option>

                      {classes
                        .filter(
                          (item) =>
                            String(item.boardId) === selectedBoard
                        )
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Select Subject
                    </label>

                    <select
                      value={selectedSubject}
                      onChange={(e) =>
                        setSelectedSubject(e.target.value)
                      }
                      disabled={!selectedClass}
                      className="w-full mt-1 border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50 text-slate-700 font-medium shadow-sm hover:border-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 cursor-pointer"
                    >
                      <option value="">Choose Subject</option>

                      {subjects
                        .filter(
                          (item) =>
                            String(item.classId) === selectedClass
                        )
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                    </select>
                  </div>

                </div>
              </div>

              {/* Chapters */}
              {(selectedSubject || searchTerm.trim()) && (
                <div className="mt-10">

                  <div className="flex justify-between items-center flex-wrap gap-3 mb-6">
                    <h3 className="text-2xl font-bold">
                      {currentSubject?.name || "Subject"} Chapters
                    </h3>

                    <span className="text-sm text-gray-500">
                      {filteredChapters.length} chapters available
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {filteredChapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:border-indigo-200 transition duration-300"
                      >

                        {/* Card Header */}
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                            CHAPTER {chapter.chapterNumber}
                          </span>

                          <span className="text-2xl">📚</span>
                        </div>

                        {/* Chapter Name */}
                        <h4 className="font-bold text-lg mt-4 min-h-14">
                          {chapter.name}
                        </h4>

                        {/* Material */}
                        <div className="border-t border-gray-100 mt-4 pt-4">

                          {chapter.materials?.length > 0 ? (
                            <div className="space-y-3">
                              {chapter.materials.map((material) => (
                                <button
                                  key={material.id}
                                  onClick={async () => {
                                    const newTab = window.open("", "_blank");
                                    try {
                                      const token = localStorage.getItem("token");
                                      const response = await fetch(
                                        `http://localhost:5000/api/chapters/materials/file/${material.id}`,
                                        {
                                          headers: {
                                            Authorization: `Bearer ${token}`,
                                          },
                                        }
                                      );
                                      if (!response.ok) {
                                        if (newTab) newTab.close();
                                        if (response.status === 403) {
                                          alert("This material requires a purchase. Please buy a plan to access it.");
                                        } else if (response.status === 401) {
                                          alert("Please login to access this PDF.");
                                        } else {
                                          alert("Unable to open PDF. Please try again.");
                                        }
                                        return;
                                      }
                                      const blob = await response.blob();
                                      const pdfUrl = URL.createObjectURL(blob);
                                      if (newTab) {
                                        newTab.location.href = pdfUrl;
                                      } else {
                                        window.location.href = pdfUrl;
                                      }
                                    } catch (error) {
                                      if (newTab) newTab.close();
                                        alert("Unable to open PDF.");
                                    }
                                  }}
                                  className="flex items-center justify-between gap-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-xl px-4 py-3 transition w-full"
                                >
                                  <span className="text-sm font-medium text-indigo-700">
                                    📄 {material.isSample ? "View Sample PDF" : "View Paid PDF"}
                                  </span>
                                  {material.isSample && (
                                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-md text-xs font-semibold">
                                      FREE
                                    </span>
                                  )}
                                </button>
                              ))}

                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">
                              Study material coming soon.
                            </p>
                          )}

                        </div>
                      </div>
                    ))}

                  </div>

                  {filteredChapters.length === 0 && (
                    <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">
                      No chapters available yet.
                    </div>
                  )}

                </div>
              )}

              {/* Empty State */}
              {!selectedSubject && !searchTerm.trim() && (
                <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-8 text-center">
                  <div className="text-4xl mb-3">📖</div>

                  <h3 className="font-bold text-lg">
                    Start Exploring
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Select your board, class and subject to view chapters.
                  </p>
                </div>
              )}

            </>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">

          <h2 className="text-2xl font-bold text-indigo-400">
            EduStore
          </h2>

          <p className="text-gray-400 mt-3">
            Empowering students through accessible learning.
          </p>

          <p className="text-gray-500 text-sm mt-6">
            © 2026 EduStore. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  );
}

function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={
          <Auth
            mode="login"
            onClose={() => navigate("/")}
            onSwitch={(mode) => navigate(`/${mode}`)}
            onSuccess={(data, mode) => {
              if (mode === "login") {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                navigate("/");
              }
            }}
          />
        }
      />

      <Route
        path="/signup"
        element={
          <Auth
            mode="signup"
            onClose={() => navigate("/")}
            onSwitch={(mode) => navigate(`/${mode}`)}
            onSuccess={() => navigate("/login")}
          />
        }
      />
    </Routes>
  );
}

export default App;

