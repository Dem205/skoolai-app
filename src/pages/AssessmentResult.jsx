import Question from '../assets/questions.svg'
import Graph from '../assets/graph.svg'
import InteractiveDonutChart from '../components/InteractiveDonutChart';
import Time from '../assets/time.svg'
import Hourglass from '../assets/timer.svg'
import Correct from '../assets/correct.svg'
import Incorrect from '../assets/incorrect.svg'
import Chevron from '../assets/chevron.svg'
import { useState } from 'react';
import {motion, AnimatePresence} from 'framer-motion'



export default function AssessmentResult({ score, questionsNumber, completionTime, topicBreakdown, questions=[], prevStep, setStep }){


    const percentageScore = (score/questionsNumber) * 100;
    // 1. Filter State: 'all' | 'correct' | 'incorrect'
      const [activeTab, setActiveTab] = useState("all");

      // 2. Accordion Expanded Items Tracker (Array of expanded indices)
      const [openQuestionIndices, setOpenQuestionIndices] = useState([]);

      // Toggle Accordion Item
      const toggleQuestion = (index) => {
        setOpenQuestionIndices((prev) =>
          prev.includes(index)
            ? prev.filter((i) => i !== index)
            : [...prev, index]
        );
      };

      // 3. Dynamic Counts
      const correctCount = score;
      const incorrectCount = questionsNumber - correctCount;

      // 4. Derived Filtered List
      const filteredQuestions = questions.filter((item) => {
        const isCorrect = item.userAnswerIndex === item.correctAnswerIndex;
        if (activeTab === "correct") return isCorrect;
        if (activeTab === "incorrect") return !isCorrect;
        return true; // 'all'
      });


    return(
        <>
            <div className="text-[#424242]">
                <h1 className="text-[20px] font-medium">Assessment Result</h1>
                <p className="text-[#989898] text-[14px]">Computer Science Fundamentals</p>
                <div className='grid grid-cols-2 gap-3 mb-4 md:grid-cols-3 md:grid-rows-2'>

                <div className={`rounded-[20px] md:bg-[#FAFAFA] md:row-span-2 ${percentageScore >= 50 ? 'bg-[#DCFCE7]' : 'bg-[#FFEBEE]'}`}>
                    <div className='px-3 py-4 bg-[#FAFAFA] rounded-[20px] w-full'>
                        <div className="flex items-center gap-2 border-b border-b-[#E5E5E5] pb-3.5">
                            <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#ECF1FA]'>
                              <img src={Question} alt="Question Icon" className="w-7 h-7" />
                            </div>
                            <p className='text-[18px]'>Your score</p>
                        </div>
                        <div className='py-6'>
                            <div className='flex justify-between items-center'>
                                <h1 className='text-2xl font-medium '>{score}/<span className='text-[#989898] text-[18px] font-normal'>{questionsNumber}</span></h1>
                                <p className={`text-xs p-1 rounded-md ${percentageScore >= 50 ? 'text-[#008236] bg-[#DCFCE7]' : 'text-[#FB3748] bg-[#FFEBEC]'}`}>{percentageScore >= 50 ? 'Perfecto!' : 'Failed'}</p>
                            </div>
                        </div>
                    </div>
                    <p className={`p-2 text-center text-2xl font-medium ${percentageScore >= 50 ? 'bg-linear-to-b from-[#17B26A] to-[#007941] bg-clip-text text-transparent' : 'text-[#ED544E]'}`}>{percentageScore}%</p>
                </div>

                <div className='px-3 py-4 bg-[#FAFAFA] rounded-[20px] w-full md:row-span-2'>
                    <div className="flex items-center gap-2 border-b border-b-[#E5E5E5] pb-3.5">
                        <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#EBF8FF]'>
                          <img src={Graph} alt="Question Icon" className="w-7 h-7" />
                        </div>
                        <p className='text-[18px]'>Breakdown</p>
                    </div>
                    <div className=''>
                        <InteractiveDonutChart correct={score} incorrect={questionsNumber - score}/>
                    </div>
                    <div className='flex flex-col justify-center items-center md:flex-row md:gap-2'>
                        <div className='flex items-center gap-1'>
                        <div className='w-2.5 h-2.5 rounded-full bg-[#0052CC] '></div>
                        <p className='text-[#666666] text-[12px]'>Correct: {score}</p>
                        </div>

                        <div className='flex items-center gap-1'>
                        <div className='w-2.5 h-2.5 rounded-full bg-[#FF4E4C] '></div>
                        <p className='text-[#666666] text-[12px]'>Incorrect: {questionsNumber - score}</p>
                        </div>
                    </div>
                </div>

                <div className='px-3 py-4 bg-[#FAFAFA] rounded-[20px] w-full'>
                    <div className="flex items-center gap-2 border-b border-b-[#E5E5E5] pb-3.5">
                        <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#F3E8FF]'>
                          <img src={Time} alt="Question Icon" className="w-7 h-7" />
                        </div>
                        <p className='text-[18px]'>Time taken</p>
                    </div>
                    <div className='py-3.5'>
                        <div className='flex justify-between items-center'>
                            <h1 className='text-[20px] font-medium '>{completionTime}</h1>
                        </div>
                    </div>

                </div>

                <div className='px-3 py-4 bg-[#FAFAFA] rounded-[20px] w-full'>
                    <div className="flex items-center gap-2 border-b border-b-[#E5E5E5] pb-3.5">
                        <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#FEF3C7]'>
                          <img src={Hourglass} alt="Question Icon" className="w-7 h-7" />
                        </div>
                        <p className='text-[18px]'>Avg. Time</p>
                    </div>
                    <div className='py-3.5'>
                        <div className='flex justify-between items-center'>
                            <h1 className='text-[20px] font-medium '>*--</h1>
                        </div>
                    </div>

                </div>
                </div>

                <div className='px-3 py-4 bg-[#FAFAFA] rounded-[20px] w-full'>
                    <p className='text-[20px] font-medium'>Topic breakdown</p>
                    <div>
                        {topicBreakdown.map((questionTopic, index)=>(
                            <div key={index} className='my-5'>
                                <div className='flex justify-between'>
                                    <span>{questionTopic.topic}</span>
                                    <div className='flex gap-2'>
                                    <span>{questionTopic.questionCount}/{questionsNumber}</span>
                                    <span className='text-[#989898]'>({questionTopic.percentage}%)</span>
                                    </div>
                                </div>
                                <div className="w-full bg-[#e9e9e9] rounded-full h-2.5">
                                    <div className="h-2.5 bg-linear-to-b from-[#083E8E] to-[#0052CC] rounded-full transition-all" style={{width: `${questionTopic.percentage}%`}}></div>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>

                {/* Filter Tabs */}
                <h2 className='font-medium text-[20px] my-3'>Questions Review</h2>
                <div className="flex gap-2 mb-6 max-w-[500px]">
                  <button
                    onClick={() => setActiveTab("all")}
                    className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                      activeTab === "all"
                        ? "bg-[#0052CC] text-white shadow-sm"
                        : "bg-white border border-[#e5e5e5] text-[#666666] hover:text-slate-800"
                    }`}
                  >
                    All ({questions.length})
                  </button>
                
                  <button
                    onClick={() => setActiveTab("correct")}
                    className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                      activeTab === "correct"
                        ? "bg-[#0052CC] text-white shadow-sm"
                        : "bg-white border border-[#e5e5e5] text-[#666666] hover:text-slate-800"
                    }`}
                  >
                    Correct ({correctCount})
                  </button>
                
                  <button
                    onClick={() => setActiveTab("incorrect")}
                    className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${
                      activeTab === "incorrect"
                        ? "bg-[#0052CC] text-white shadow-sm"
                        : "bg-white border border-[#e5e5e5] text-[#666666] hover:text-slate-800"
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
                        className="bg-[#fafafa] hover:bg-slate-100/60 rounded-2xl  transition-all"
                      >
                        {/* Accordion Header Bar (Clickable) */}
                        <button
                          onClick={() => toggleQuestion(index)}
                          className="w-full p-4 gap-3"
                        >
                          <div className={`w-full flex justify-between items-start" ${isOpen ? "border-b border-[#E5E5E5] pb-4" : "border-none"}`}>
                            <div className='flex gap-2.5'>
                            {/* Question Number */}
                            <h3 className='text-[#989898] bg-[#fefefe] p-1 rounded-md h-fit'>Q{index + 1}.</h3>
                            {/* Question Title */}
                            <h3 className=" text-[#424242] p-0 text-start mr-2">
                              {q.question}
                            </h3>
                            </div>

                            <div className='flex shrink-0 gap-3 '>
                                <img src={isCorrect ? Correct : Incorrect} className='h-5 w-5' alt="" />
                                <img src={Chevron} className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : "rotate-0"}`} alt="" />
                            </div>
                          </div>
                            
                        </button>
                        
                        {/* Collapsible Options Body */}
                        <AnimatePresence>
                        {isOpen && (
                        <motion.div
                              key="content"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                          <div className="p-4 pt-0  mt-1 flex flex-col gap-2">
                            {isCorrect ? (
                              /* 1. Correct Answer State */
                              <div className=" rounded-xl text-sm flex flex-col gap-2">

                                  <span className="text-xs text-green-600 w-fit p-1 rounded-[6px] bg-[#DCFCE7] block mb-0.5">
                                    Correct!
                                  </span>
                                  <span className="bg-white p-2.5 rounded-[12px] text-[#666666]">{q.options[q.userAnswerIndex]}</span>


                              </div>
                            ) : (
                              /* 2. Incorrect Answer State */
                              <div className='flex flex-col gap-4'>
                                {/* Show what the user picked */}
                                <div>
                                  <div className=" rounded-xl flex flex-col gap-2">
                                    <span className="text-xs text-[#FB3748] p-1 rounded-[6px] w-fit bg-[#FFEBEC]">
                                      Incorrect!
                                    </span>
                                    <span className="bg-white p-2.5 rounded-[12px] text-[#666666]">
                                      {q.userAnswerIndex !== null ? q.options[q.userAnswerIndex] : "Not Answered"}
                                    </span>
                                  </div>
                                </div>
                            
                                {/* Show the actual correct answer */}
                                <div>
                                  <div className="rounded-xl flex flex-col gap-2">
                                    <span className="text-xs text-[#008236] p-1 rounded-[6px] bg-[#DCFCE7] w-fit">
                                      Correct Answer
                                    </span>
                                    <span className="bg-white p-2.5 rounded-[12px] text-[#666666]">{q.options[q.correctAnswerIndex]}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                          </motion.div>
                        )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>
      <div className="flex flex-col items-center gap-4 md:flex-row md:justify-end my-8 md:my-10">

        <button
          // onClick={setStep((prev)=>{ prev - 1})}
          className="px-6 py-3 bg-[#0052cc] text-white text-[20px] rounded-full md:rounded-[24px] w-fit max-w-xs"
        >
            Retake assessment
        </button>


          <button
            onClick={prevStep}
            className="px-6 py-3 bg-[#fafafa] md:bg-[#FEFEFE] md:border md:border-[#E5E5E5] text-[#666666] text-[20px] rounded-full md:rounded-[24px] w-fit max-w-xs"
          >
            Back to dashboard
          </button>

      </div>
            </div>
        </>
    )
}
