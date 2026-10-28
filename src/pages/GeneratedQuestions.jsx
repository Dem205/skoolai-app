import question from '../assets/questions.svg'

function GeneratedQuestions({ questionsNumber, aiResponse, setStep, setIsQuizComplete }) {
  const responseData = aiResponse ? JSON.parse(aiResponse):null;
  console.log(responseData);

      const difficultyColors = {
      easy: "text-[#008236] bg-[#DCFCE7]",
      medium: "text-[#A65F00] bg-[#FEF9C2]",
      hard: "text-[#FB3748] bg-[#FFEBEC]"
    }

  
  const filterQuestions = () => {
    const easy = responseData.questions.find(item => item.difficulty === "easy");
    const medium = responseData.questions.find(item => item.difficulty === "medium");
    const hard = responseData.questions.find(item => item.difficulty === "hard");


    return [ easy, medium, hard ].filter(Boolean);
  }

    return(
        <>
        <div>
            <h2 className="text-xl font-medium text-[#424242]">Your practice questions are ready</h2>
            <p className="text-[#989898] text-[16px] leading-[-100]">
                These questions were created from the analysis of your uploaded material
            </p>
            <div className="bg-[#f9f9f9] p-5 rounded-[20px] mt-4 flex flex-col gap-3">
              <div className='md:flex md:items-center md:gap-3 md:pb-4  md:border-b md:border-b-[#E5E5E5]'>
                <div className='flex items-center justify-center w-13 h-13 rounded-full bg-[#ECF1FA]'>
                  <img src={question} alt="Question Icon" className="w-7 h-7" />
                </div>
                <p className='hidden font-light text-[16px] text-[#424242] md:flex'>Questions generated from your documents</p>
              </div>
              <div>
                <span className='font-medium text-[28px]'>{questionsNumber}</span>
                <p className='font-light text-[16px] text-[#989898] md:hidden'>Questions generated from your documents</p>
              </div>
            </div>

            <div className="mt-6 p-5 bg-[#fafafa] rounded-[20px]">
              <h3 className="font-medium text-[16px] mb-2">Questions Preview</h3>
              <div className="">
                {filterQuestions().map((quiz, index) => (
                <div key={index} className="flex flex-col items-start gap-2.5 bg-[#fefefe] rounded-2xl px-4 py-2.5 mb-3">
                  <p className={`text-[14px] inline p-2 rounded-[10px] ${difficultyColors[quiz.difficulty]}`}>{quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1)}</p>
                  <p className="font-medium text-[#424242] text-[16px]">{quiz.question}</p>
                </div>
              ))}
              </div>
            </div>
            <div className='flex justify-center my-3'>
                  <button onClick={()=>{setIsQuizComplete(false); setStep((prev) => prev + 1)}} className="bg-[#0052CC] text-[#fefefe] px-6 py-3 rounded-full font-medium hover:bg-[#0041a3] transition-colors shadow-sm text-[20px]">Start</button>
                </div>
        </div>
        </>
    )
}

export default GeneratedQuestions;