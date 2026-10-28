import question from '../assets/questions.svg';
import repeat from '../assets/repeate-music.svg';
import keyTopics from '../assets/key-topics.svg';
import calendarSearch from '../assets/calendar-search.svg';
import line from '../assets/line.svg';
import stars from '../assets/stars.svg';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import useMobile from '../hooks/useMobile';
import { Spinner } from '../components/Spinner';





const AiInsights = ({ aiResponse, onActionTrigger, questionsNumber, setQuestionsNumber }) => {
  const responseData = aiResponse ? JSON.parse(aiResponse) : null;
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false)
  const isMobile = useMobile();
  

  useEffect(()=>{
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    // Clean up style if the component unmounts abruptly
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen])

  
  const MAX_VALUE = 100;
  function handleValueSelection(e){
    const newValue = e.target.value;

    setQuestionsNumber(e.target.value);
    if(newValue > MAX_VALUE){
      setQuestionsNumber(MAX_VALUE)
    }else{
      setQuestionsNumber(newValue)
    }
  }


  return (
    <div className=" bg-white animate-in fade-in duration-300 font-geist">
            <h2 className="text-xl font-medium text-[#424242]">Analysis Completed</h2>
            <p className="text-[#989898] text-[16px] leading-[-100]">
              SkoolAI has identified key patterns and repeated questions in your documents
            </p>
            <div className="whitespace-pre-wrap text-[#424242] text-sm leading-relaxed my-3 grid grid-cols-2 gap-3 md:gap-6 md:grid-cols-3">
              {/* {aiResponse || "No generated insights found."} */}
              <div className="bg-[#f9f9f9] p-5 rounded-[20px] flex flex-col gap-3 col-span-2 md:col-auto">
                <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#ECF1FA]'>
                  <img src={question} alt="Question Icon" className="w-7 h-7" />
                </div>
                <div>
                  <span className='font-medium text-[28px]'>{responseData.questionsDetected}</span>
                  <p className='font-light text-[16px] text-[#989898]'>Questions detected</p>
                </div>
              </div>


                <div className="bg-[#f9f9f9] p-5 rounded-[20px] flex flex-col gap-3 w-full">
                  <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#fef3c7]'>
                    <img src={repeat} alt="Question Icon" className="w-7 h-7" />
                  </div>
                  <div>
                    <span className='font-medium text-[28px]'>{responseData.repeatedCount}</span>
                    <p className='font-light text-[14px] md:text-[16px] text-[#989898]'>Repeated questions</p>
                  </div>
                </div>

                <div className="bg-[#f9f9f9] p-5 rounded-[20px] flex flex-col gap-3 w-full">
                  <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#E8FBF1]'>
                    <img src={keyTopics} alt="Key Topics Icon" className="w-7 h-7" />
                  </div>
                  <div>
                    <span className='font-medium text-[28px]'>{responseData.keyQuestions.length}</span>
                    <p className='font-light text-[14px] md:text-[16px] text-[#989898]'>Key topics</p>
                  </div>
                </div>

            </div>

            <div className='flex flex-col gap-4 md:gap-8'>
              <div className="p-5 bg-[#fafafa] rounded-[20px]">
              <h5 className='text-[18px] text-[#424242] my-2'>Repeated questions</h5>
              {responseData.rankedRepeats.length > 0 ? (
                  <div>
                    {responseData.rankedRepeats.map((item, index) => {
                      const veryHigh = item.priorityLabel === 'Very High';
                      const high = item.priorityLabel === 'High';
                      const medium = item.priorityLabel === 'Medium';
                    
                      // Use a standard JavaScript if statement here, since it is 
                      // inside the map function body before returning JSX.
                      if (veryHigh) {
                        return (
                          <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                            <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#DCFCE7] text-[#008236] ">
                              {item.priorityLabel}
                            </p>
                            <h3 className='font-medium text-[#424242]'>{item.questionText}</h3>
                            </div>
                            <div className='flex items-center justify-between gap-3'>
                              <div className='flex items-center gap-0.5'>
                              <div className='flex items-center gap-3'>
                              <img src={calendarSearch} alt="Calendar Search Icon" className="w-5 h-5" />
                              <p className='text-[12px] text-[#424242]'>Appeared {item.frequency}</p>
                              </div>
                              <img src={line} alt="Line Icon" className="w-5 h-5" />
                              </div>
                              <div className='flex h-fit text-[12px] text-[#A65F00] bg-[#FEF3C7] p-2 rounded-[8px] '>
                              {item.years.map((year, yearIndex) => (
                                <p key={yearIndex} className=''>
                                  {item.years.length !== yearIndex + 1 ? `${year} • \u00A0` : `${year}.`}
                                </p>
                              ))}
                              </div>
                            </div>
                          </div>
                        );
                      } else if (high) {
                        return (
                          <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                            <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#DBEAFE] text-[#0052CC] ">
                              {item.priorityLabel}
                            </p>
                            <h3 className='font-medium text-[#424242]'>{item.questionText}</h3>
                            </div>
                            <div className='flex items-center justify-between gap-0.5'>
                              <div className='flex items-center gap-3'>
                              <img src={calendarSearch} alt="Calendar Search Icon" className="w-5 h-5" />
                              <p className='text-[12px] text-[#424242]'>Appeared {item.frequency}</p>
                              <img src={line} alt="Line Icon" className="w-5 h-5" />
                              </div>
                              <div className='flex text-[12px] text-[#A65F00] bg-[#FEF3C7] p-2 rounded-[8px]'>
                                {item.years.map((year, yearIndex) => (
                                  <p key={yearIndex} className=''>
                                    {item.years.length !== yearIndex + 1 ? `${year} • \u00A0` : `${year}`}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      } else if (medium) {
                        return (
                          <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                            <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#DCFCE7] text-[#008236] ">
                              {item.priorityLabel}
                            </p>
                            <h3 className='font-medium text-[#424242]'>{item.questionText}</h3>
                            </div>
                            <div className='flex items-center justify-between gap-0.5'>
                            <div className='flex items-center gap-3'>
                              <img src={calendarSearch} alt="Calendar Search Icon" className="w-5 h-5" />
                              <p className='text-[12px] text-[#424242]'>Appeared {item.frequency}</p>
                              <img src={line} alt="Line Icon" className="w-5 h-5" />
                            </div>
                              <div className='flex flex-wrap flex-2 text-[12px] text-[#A65F00] bg-[#FEF3C7] p-2 rounded-[8px]'>
                                {item.years.map((year, yearIndex) => (
                                  <p key={yearIndex} className=''>
                                    {item.years.length !== yearIndex + 1 ? `${year} • \u00A0` : `${year}.`}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      }
                    
                      // Optional: Handle what happens if it's high or medium
                      return null; 
                    })}
                  </div>
                ) : (
                  <p className='text-[#424242] text-[16px]'>No repeated questions found.</p>
                )}
              </div>

              <div className="p-5 bg-[#fafafa] rounded-[20px]">
                <h5 className='text-[18px] text-[#424242] my-2'>Exam Topics & Coverage</h5>
                  {responseData.keyQuestions.map((item, index) => {
                    const percentage = parseInt(item.appearancePercentage, 10);
                    const rating = Math.round((percentage/100) * 20);
                    const remainder = 20 - rating;
                    if(percentage >= 60) {
                      return (
                        <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                          <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#FFEBEC] text-[#FB3748] ">
                              High Priority
                            </p>
                            <h3 className='font-medium text-[#424242] mb-3'>{item.topic}</h3>
                            <div className='flex justify-between items-center'>
                            <div>
                            {Array.from({ length: rating }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-linear-to-b from-[#0052CC] to-[#083E8E] rounded-full mr-1.25"></span>
                            ))}
                            {Array.from({ length: remainder }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-[#e9e9e9] rounded-full mr-1"></span>
                            ))}
                            </div>
                            <img src={line} alt="Line Icon" className="" />
                            <p className='font-medium text-[20px] text-[#424242]'>{percentage}%</p>
                            </div>
                          </div>
                        </div>
                      );
                      }
                      else if(percentage >= 10 && percentage < 60) {
                      return (
                        <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                          <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#FEF9C2] text-[#A65F00] ">
                              Medium Priority
                            </p>
                            <h3 className='font-medium text-[#424242] mb-3'>{item.topic}</h3>
                            <div className='flex justify-between items-center'>
                            <div>
                            {Array.from({ length: rating }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-linear-to-b from-[#0052CC] to-[#083E8E] rounded-full mr-1.25"></span>
                            ))}
                            {Array.from({ length: remainder }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-[#e9e9e9] rounded-full mr-1"></span>
                            ))}
                            </div>
                            <img src={line} alt="Line Icon" className="w-5 h-5" />
                            <p className='font-medium text-[20px] text-[#424242]'>{percentage}%</p>
                            </div>
                          </div>
                        </div>
                      );
                      }
                      else if(percentage < 10) {
                      return (
                        <div key={index} className="flex flex-col gap-5 p-3 bg-[#fefefe] rounded-[10px] mb-2">
                          <div className="">
                            <p className="w-fit text-xs p-2 mb-2 rounded-[10px] bg-[#FAFAFA] text-[#989898] ">
                              Low Priority
                            </p>
                            <h3 className='font-medium text-[#424242] mb-3'>{item.topic}</h3>
                            <div className='flex justify-between items-center'>
                            <div>
                            {Array.from({ length: rating }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-linear-to-b from-[#0052CC] to-[#083E8E] rounded-full mr-1.25"></span>
                            ))}
                            {Array.from({ length: remainder }).map((_, i) => (
                              <span key={i} className="inline-block w-1.25 h-6 bg-[#e9e9e9] rounded-full mr-1"></span>
                            ))}
                            </div>
                            <img src={line} alt="Line Icon" className="w-5 h-5" />
                            <p className='font-medium text-[20px] text-[#424242]'>{percentage}%</p>
                            </div>
                          </div>
                        </div>
                      );
                      }
                      return null;
                    })}
              </div>
            </div>

              <div className="mt-6 p-5 bg-[#ECF1FA] rounded-[20px]">
                    <h5 className='text-[18px] text-[#0052CC] my-4'><img src={stars} alt="" className='inline mr-0.5' /> Patterns Detected</h5>
                    <div className='grid md:grid-cols-1 md:grid-cols-2 md:gap-4 gap-4'>
                    {responseData.insightSummary.map((item, index) => (
                      <div key={index} className="flex flex-col p-3 bg-[#fefefe] rounded-2xl">
                        <p className='text-[16px] text-[#424242] font-medium'>{item}</p>
                      </div>
                    ))}
                    </div>
              </div>
              <div className="flex justify-center my-6">
                    <button onClick={()=>{setIsOpen(true)}} className="bg-[#0052CC] text-white w-50 max-w-md py-3.5 rounded-full font-medium hover:bg-[#0041a3] transition-colors shadow-sm">Generate Questions</button>
              </div>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Layer (Handles blur and click-outside-to-close) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-[#1c1c1c]/15 backdrop-blur-[2px]"
            />

            {/* Bottom Sheet Modal */}
            <div className="fixed inset-0 bottom-0 z-50 flex items-end justify-center pointer-events-none p-0 md:items-center md:p-4">
            <motion.div
              className="relative w-full max-w-md bg-white rounded-t-[30px] p-6 pb-10 shadow-2xl pointer-events-auto md:rounded-[30px]  dark:border-zinc-800 touch-none"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={0.2}
              onDragEnd={(event, info) => {
                // If dragged down past 150px or dragged down fast, close it
                if (info.offset.y > 150 || info.velocity.y > 500) {
                  setIsOpen(false);
                }
              }}
            >
              {/* Drag Handle Container */}
              <div className="flex w-full justify-center pb-6 cursor-grab active:cursor-grabbing md:hidden">
                <div className="h-1.5 w-12 rounded-full bg-[#d5d5d5]" />
              </div>

              {/* Modal Content */}
              <div className="overflow-y-auto custom-scrollbar text-[#424242]">
                <h2 className="text-[20px] md:text-[24px] font-medium">How many Questions?</h2>
                <p className="mb-6 text-[16px] text-[#989898] font-regular">
                  Based on the patterns we found in your past papers.
                </p>
                <div className="space-y-2 bg-[#FAFAFA] p-4 rounded-2xl md:grid md:grid-cols-2 md:gap-6 md:bg-[#ffffff] md:p-0">
                  <label htmlFor="ten" className="flex items-center justify-between border-b pb-4 border-b-[#e5e5e5] md:bg-[#fafafa] md:border-0 md:p-4 md:rounded-[20px] md:has-checked:bg-[#E8FBF1] md:has-checked:border md:has-checked:border-[#0052CC] transition-all cursor-pointer">
                    <div className="text-[20px] text-[#424242] font-medium">
                      10 <span className="block text-[#989898] text-[16px] font-normal">Quick Review</span>
                    </div>
                    <input 
                      type="radio" 
                      name="questionCount" 
                      id="ten" 
                      value="10" 
                      onChange={handleValueSelection} 
                      checked={questionsNumber == 10} 
                    />
                  </label>
                  <label htmlFor="twenty" className="flex items-center justify-between border-b pb-4 border-[#e5e5e5] md:border-0 md:bg-[#fafafa] md:p-4 md:rounded-[20px] md:has-checked:bg-[#E8FBF1] md:has-checked:border md:has-checked:border-[#0052CC] transition-all cursor-pointer">
                    <div className="text-[20px] text-[#424242] font-medium">
                      20 <span className="block text-[#989898] text-[16px] font-normal">Recommended</span>
                    </div>
                    <input 
                      type="radio" 
                      name="questionCount" 
                      id="twenty" 
                      value="20" 
                      onChange={handleValueSelection} 
                      checked={questionsNumber == 20} 
                    />
                  </label>
                  <label htmlFor="thirty" className="flex items-center justify-between border-b pb-4 border-[#e5e5e5] md:border-0 md:bg-[#fafafa] md:p-4 md:rounded-[20px] md:has-checked:bg-[#E8FBF1] md:has-checked:border md:has-checked:border-[#0052CC] transition-all cursor-pointer">
                    <div className="text-[20px] text-[#424242] font-medium">
                      30 <span className="block text-[#989898] text-[16px] font-normal">Full practice set</span>
                    </div>
                    <input 
                      type="radio" 
                      name="questionCount" 
                      id="thirty" 
                      value="30" 
                      onChange={handleValueSelection} 
                      checked={questionsNumber == 30} 
                    />
                  </label>
                  <label htmlFor="fifty" className="flex items-center justify-between border-b pb-4 border-[#e5e5e5] md:border-0 md:bg-[#fafafa] md:p-4 md:rounded-[20px] not-last:md:has-checked:bg-[#E8FBF1] md:has-checked:border md:has-checked:border-[#0052CC] transition-all cursor-pointer">
                    <div className="text-[20px] text-[#424242] font-medium">
                      50 <span className="block text-[#989898] text-[16px] font-normal">Mock exam</span>
                    </div>
                    <input 
                      type="radio" 
                      name="questionCount" 
                      id="fifty" 
                      value="50" 
                      onChange={handleValueSelection} 
                      checked={questionsNumber == 50} 
                    />
                  </label>
                  <div className="flex flex-col col-span-2">
                    <label htmlFor="custom" className="cursor-pointer text-[20px] text-[#424242] font-medium">
                      Custom
                    </label>
                    <input type="number" name="questionCount" id="custom" min="1" max={MAX_VALUE} className="border border-[#e5e5e5] rounded-2xl py-3 px-2 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder='Enter any number, capped at 100' onChange={handleValueSelection}/>
                  </div>
                </div>
                <div className='md:my-7'>
                  {!isMobile && <hr style={{color: '#E5E5E5', backgroundColor:'#E5E5E5'}} />}
                </div>
                <div className='flex justify-center mt-3'>
                  <motion.button
                    layout
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    onClick={() => {
                      onActionTrigger("generate-quiz");
                      setIsLoading(true);
                    }}
                    className="bg-[#0052CC] text-white max-w-md py-4 px-3.5 rounded-full font-medium hover:bg-[#0041a3] transition-colors shadow-sm text-[20px] disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={questionsNumber <= 0 || isLoading}
                  >
                    {isLoading ? (
                      <motion.span>
                        <span>Generating your practice questions </span>
                        <Spinner size="sm" color="text-white" />
                      </motion.span>
                    ) : (
                      `Generate ${questionsNumber} Question${questionsNumber === 1 ? "" : "s"}`
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
              
      </div>
  );
}

export default AiInsights;