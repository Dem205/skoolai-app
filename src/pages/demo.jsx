return (
    <div className="w-full max-w-2xl mx-auto p-4">
      
      {/* Summary Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6 text-center">
        <h1 className="text-2xl font-bold mb-2 text-slate-800">Assessment Result</h1>
        <p className="text-slate-600">
          Score: <strong className="text-slate-800">{score}</strong> / {questionsNumber}
        </p>
        <p className="text-slate-500 text-sm mt-1">Time Spent: {completionTime}</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 bg-[#f4f4f5] p-1.5 rounded-2xl mb-6">
        <button
          onClick={() => setActiveTab("all")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === "all"
              ? "bg-white text-slate-800 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          All ({questions.length})
        </button>

        <button
          onClick={() => setActiveTab("correct")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === "correct"
              ? "bg-white text-green-600 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Correct ({correctCount})
        </button>

        <button
          onClick={() => setActiveTab("incorrect")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === "incorrect"
              ? "bg-white text-red-600 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Incorrect ({incorrectCount})
        </button>
      </div>

      {/* Accordion Questions List */}
      <div className="flex flex-col gap-3">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-white rounded-2xl border">
            No questions found for this filter.
          </div>
        ) : (
          filteredQuestions.map((q, index) => {
            const isCorrect = q.userAnswerIndex === q.correctAnswerIndex;
            const isOpen = openQuestionIndices.includes(index);

            return (
              <div
                key={index}
                className="bg-[#fafafa] rounded-2xl border border-[#e5e5e5] overflow-hidden transition-all"
              >
                {/* Accordion Header Bar (Clickable) */}
                <button
                  onClick={() => toggleQuestion(index)}
                  className="w-full p-4 flex items-center justify-between text-left gap-3 hover:bg-slate-100/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {/* Status Badge: Tick or Cross */}
                    <span
                      className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold ${
                        isCorrect
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {isCorrect ? "✓" : "✕"}
                    </span>

                    {/* Question Title */}
                    <h3 className="font-medium text-slate-800 text-base leading-snug">
                      <span className="font-semibold mr-1">Q{index + 1}.</span> {q.question}
                    </h3>
                  </div>

                  {/* Animated Chevron Icon */}
                  <svg
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Collapsible Options Body */}
                {isOpen && (
                  <div className="p-4 pt-0 border-t border-[#e5e5e5]/60 mt-1 flex flex-col gap-2">
                    {q.options.map((option, optIdx) => {
                      const isTargetCorrect = optIdx === q.correctAnswerIndex;
                      const isUserSelected = optIdx === q.userAnswerIndex;

                      let style = "bg-white border-[#e5e5e5] text-slate-700";

                      if (isTargetCorrect) {
                        // Correct option always highlighted green
                        style = "bg-green-50 border-green-500 text-green-700 font-semibold";
                      } else if (isUserSelected && !isCorrect) {
                        // User's wrong selection highlighted red
                        style = "bg-red-50 border-red-500 text-red-700 font-semibold";
                      } else {
                        // Unselected neutral options
                        style = "bg-white border-slate-200 text-slate-400 opacity-70";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-3.5 rounded-xl border text-sm flex justify-between items-center ${style}`}
                        >
                          <span>{option}</span>

                          {/* Role Indicators */}
                          <div className="flex gap-2 items-center">
                            {isUserSelected && (
                              <span className="text-xs px-2 py-0.5 rounded bg-slate-200 text-slate-600 font-normal">
                                Your Choice
                              </span>
                            )}
                            {isTargetCorrect && (
                              <span className="text-xs px-2 py-0.5 rounded bg-green-200 text-green-800 font-normal">
                                Correct Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );