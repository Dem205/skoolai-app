import { useState, useRef, useEffect, useCallback } from "react";
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowExpand01Icon, ArrowShrink01Icon } from '@hugeicons/core-free-icons'
import { motion } from 'framer-motion';
import QuizSubmit from "./modals/QuizSubmit";
import AssessmentResult from "./AssessmentResult";
import Questions from '../assets/questions.svg'
import Correct from '../assets/correct.svg'
import ArrowRight from '../assets/arrow-right.svg'
import ArrowLeft from '../assets/arrow-left.svg'

function Quiz({ questionsNumber, aiResponse, isQuizComplete, setIsQuizComplete, prevStep, setStep }) {
  const responseData = aiResponse ? JSON.parse(aiResponse) : null;
  const questions = responseData?.questions || [];
  const topicBreakdown = responseData?.metadata?.topicBreakdown;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  
  const [completionTime, setCompletionTime] = useState(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
  const currentQuestion = questions[currentQuestionIndex];
  // Store user answers as a map: { [questionIndex]: selectedOptionIndex }
  const [userAnswers, setUserAnswers] = useState({});
  const startTimeRef = useRef(null);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const formatTimeSpent = (totalSeconds) => {
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);
    if (minutes === 0) {
      return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    } else {
      return `${minutes} minute${minutes !== 1 ? 's' : ''} and ${seconds} second${seconds !== 1 ? 's' : ''}`;
    }
  };

  const handleOptionSelection = useCallback((optionIndex) => {
    // Record selection mapped to the current QUESTION index
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  }, [currentQuestionIndex])

  const handleSubmit = useCallback(() => {
    const endTime = Date.now();
    const elapsedTime = Math.floor((endTime - startTimeRef.current) / 1000);
    setCompletionTime(formatTimeSpent(elapsedTime));
    setIsQuizComplete(true);
    setIsOpen(false);
  }, [])

  console.log(userAnswers)



useEffect(() => {
  const handleKeyDown = (event) => {
    if(isOpen){
        if (event.key === "Enter") {
          handleSubmit();
        }
        return;
    }

    if (isQuizComplete) return;
    if (event.key === "ArrowRight") {
      setCurrentQuestionIndex((prevIndex) => {
        if (prevIndex < questions.length - 1) {
          return prevIndex + 1;
        } else {
          setIsOpen(true); // Open submit modal if on last question
          return prevIndex;
        }
      });
    } else if (event.key === "ArrowLeft") {
      setCurrentQuestionIndex((prevIndex) => Math.max(0, prevIndex - 1));
    } 



    const keyToOptionMap = {
        a: 0,
        b: 1,
        c: 2,
        d: 3
    }

    if(Object.hasOwn(keyToOptionMap, event.key)){
        const optionIndex = keyToOptionMap[event.key]
        if (currentQuestion && optionIndex < currentQuestion.options.length) {
            handleOptionSelection(optionIndex);
        }
    }
  };
  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, [questions.length,
     isOpen,
      currentQuestion,
       isQuizComplete,
        handleOptionSelection,
        handleSubmit]); // Re-runs only if questions array changes



  
  // Get the answer selected for the ACTIVE question (if any)
  const selectedAnswerIndex = userAnswers[currentQuestionIndex] ?? null;


  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Reached the end -> Open confirmation modal
      setIsOpen(true);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  // Count answered questions dynamically for the modal prompt
  const answeredQuestionsCount = Object.keys(userAnswers).length;

  if (isQuizComplete) {
    // Transform original questions array to append user answers
    const processedQuestions = questions.map((q, idx) => ({
      ...q,
      userAnswerIndex: userAnswers[idx] ?? null,
    }));

    // Calculate final score dynamically based on truth match
    const finalScore = processedQuestions.filter(
      (q) => q.userAnswerIndex === q.correctAnswerIndex
    ).length;


    return (
      <AssessmentResult
        score={finalScore}
        questionsNumber={questionsNumber}
        completionTime={completionTime}
        topicBreakdown={topicBreakdown}
        questions={processedQuestions}
        prevStep={prevStep}
        setStep={setStep}
      />
    );
  } else{console.log("Quiz ont complete")}
    return (
    <>
        <div className="md:flex justify-between items-center mb-4 hidden ">
            <div className=''>
                <h1 className="text-[#424242] font-medium text-2xl">Practice Assessment</h1>
                <p className="text-[#989898]">Chemistry Fundamentals</p>
            </div>
            

            {isSummaryOpen && (
                <button className="bg-[#FAFAFA] p-2.5 rounded-full hidden md:block" onClick={()=>{setIsSummaryOpen(false)}}>
                    <HugeiconsIcon icon={ArrowExpand01Icon} size={24} color="currentColor" strokeWidth={1.5} />
                </button>
            )}
            {!isSummaryOpen && (
                <button className="bg-[#FAFAFA] p-2.5 rounded-full hidden md:block" onClick={()=>{setIsSummaryOpen(true)}}>
                    <HugeiconsIcon icon={ArrowShrink01Icon} size={24} color="currentColor" strokeWidth={1.5} style={{ transform: 'rotate(90deg)' }} />
                </button>
            )}

        </div>
    <div className=''>
      <p className="text-sm text-[#989898]">
        Question {currentQuestionIndex + 1} of {questionsNumber}
      </p>
      
      {/* Progress Bar */}
      <div className="w-full bg-[#e9e9e9] rounded-full h-2.5 lg:hidden mb-6">
        <div
          className="h-2.5 bg-linear-to-b from-[#0052CC] to-[#083E8E] rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
      </div>

        <div className={`w-full  ${isSummaryOpen ? "grid grid-cols-6 gap-4" : ""}`}>
            {/* Question Card */}
            <motion.div layout  className="bg-[#FAFAFA] py-4 px-3 text-[#424242] rounded-2xl w-full h-fit col-span-6  md:col-span-4">
              <h2 className="mb-3 font-medium text-lg">{currentQuestion.question}</h2>
              <div className="flex flex-col items-start gap-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswerIndex === index;
                  return (
                    <button
                      key={index}
                      onClick={() => handleOptionSelection(index)}
                      className={`border w-full text-start p-4 rounded-2xl transition-all ${
                        isSelected
                          ? "bg-[#E8FBF1] text-[#424242] border-[#0052cc]"
                          : "bg-[#fefefe] border-[#e5e5e5] text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Exam Summary */}
            {isSummaryOpen && (
                <div className="col-span-2 flex flex-col gap-4 hidden md:flex">
                <div className="bg-[#FAFAFA] h-fit p-3 rounded-[16px]">
                    <p>Exam Summary</p>
                    <div className="grid grid-cols-2 gap-3 my-4">
                        <div className="bg-white p-3 rounded-[14px]">
                            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-b-[#E5E5E5]">
                                <img src={Questions} alt="" />
                                <span className="text-[#424242] text-sm">Questions</span>
                            </div>
                            <h1 className="font-medium text-[#424242] text-[20px]">{currentQuestionIndex + 1}/<span className="font-normal text-[16px] text-[#989898]">{questions.length}</span></h1>
                        </div>

                        <div className="bg-white p-3 rounded-[14px]">
                            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-b-[#E5E5E5]">
                                <img src={Correct} alt="" />
                                <span className="text-[#424242] text-sm">Completed</span>
                            </div>
                            <h1 className="font-medium text-[#424242] text-[20px]">{answeredQuestionsCount}/<span className="font-normal text-[16px] text-[#989898]">{questions.length}</span></h1>
                        </div>
                    </div>

                    <div className="flex justify-between text-[#989898] text-[14px]">
                        <p>Progress</p>
                        <p>{progressPercentage}%</p>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-[#e9e9e9] rounded-full h-2.5 mb-2">
                      <div
                        className="h-2.5 bg-linear-to-b from-[#0052CC] to-[#083E8E] rounded-full transition-all duration-300"
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[#989898] text-[14px]">
                        <p>Remaining</p>
                        <p>{questions.length - answeredQuestionsCount} questions</p>
                    </div>
                </div>

                <div className="bg-[#FAFAFA] h-fit p-3 rounded-[16px] text-[#989898]">
                    <p className="mb-2">Keyboard Shortcuts</p>
                    <ul className="bg-white list-none p-3 rounded-[14px] flex flex-col gap-3">
                        <li className="flex justify-between items-center">
                            <p>Select Option</p>
                            <p className="border border-[#E5E5E5] p-1 rounded-[8px]">A - D</p>
                        </li>
                        <li className="flex justify-between items-center">
                            <p>Next Question</p>
                            <div className="p-1 border border-[#E5E5E5] rounded-[8px]"><img className="h-5 w-5" src={ArrowRight} alt="" /></div>
                        </li>
                        <li className="flex justify-between items-center">
                            <p>Previous Question</p>
                            <div className="p-1 border border-[#E5E5E5] rounded-[8px]"><img className="h-5 w-5" src={ArrowLeft} alt="" /></div>
                        </li>
                    </ul>
                </div>
                </div>
            )}
      </div>

      {/* Navigation Buttons */}
      <div className="md:py-7 md:bg-[#FAFAFA] md:px-4 my-6">
      <div className="flex flex-col items-center gap-4  md:flex-row-reverse md:justify-between ">

        <button
          className="px-6 py-3 bg-[#0052cc] text-white text-[20px] rounded-full md:rounded-[24px] w-fit max-w-xs"
          onClick={handleNextQuestion}
        >
          {currentQuestionIndex === questions.length - 1 ? "Submit" : "Next question"}
        </button>

        {currentQuestionIndex > 0 && (
          <button
            className="px-6 py-3 bg-[#fafafa] md:bg-[#FEFEFE] md:border md:border-[#E5E5E5] text-[#666666] text-[20px] rounded-full md:rounded-[24px] w-fit max-w-xs"
            onClick={handlePrevQuestion}
          >
            Previous question
          </button>
        )}
      </div>
        <p className="text-xs text-center text-[#989898] hidden md:block mt-4">Use keyboard shortcuts A–D to select answers · Arrow keys to navigate </p>
      </div>

      {/* Confirmation Modal */}
      <QuizSubmit
        handleSubmit={handleSubmit}
        questionsNumber={questionsNumber}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        setIsQuizComplete={setIsQuizComplete}
        answeredQuestions={answeredQuestionsCount}
      />
    </>
  );
}

export default Quiz;