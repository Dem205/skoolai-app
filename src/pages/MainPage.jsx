import avatar from "../assets/avatar.png";
import uploadAnalysis from "../assets/upload-analysis.svg";
import uploadToAsk from "../assets/upload-to-ask.svg";
import backArrow from "../assets/back-arrow.svg";
import { useState, useEffect } from "react";
import UploadForAnalysis from "./UploadForAnalysis";
import { createClient } from "@supabase/supabase-js";
import AiInsights from "./AiInsights";
import GeneratedQuestions from "./GeneratedQuestions";
import Quiz from "./Quiz";
import OfflineModal from "./modals/OfflineModal";
import LeaveAssessment from "./modals/LeaveAssessment";
import useMobile from "../hooks/useMobile";
import {motion, AnimatePresence} from 'framer-motion'





// import { runSkoolAIEngine } from "../services/skoolAiEngine";

console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);
console.log("Supabase Anon Key exists:", !!import.meta.env.VITE_SUPABASE_ANON_KEY);

// Initialize Supabase with your environmental tokens
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function MainPage() {
  const [selectedOption, setSelectedOption] = useState("analysis");
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]); // Shared lifted file state
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [questionsNumber, setQuestionsNumber] = useState(20);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isOpen, setIsOpen] = useState(false)
  const [isOpenLeave, setIsOpenLeave] = useState(false)
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const isMobile = useMobile();


  console.log(step)
  useEffect(() => {
    const handleOnline = () =>{
      setIsOffline(false);
      setIsOpen(false);
    }
    const handleOffline = () =>{
      setIsOffline(true);
      setIsOpen(true);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  }, [])

  const handleRetryConnection = ()=>{
    if(navigator.onLine){
      setIsOffline(false);
    }else{
      setIsOffline(true);
    }
  }
  console.log(isOpen)


  const nextStep = () => {
    setStep((prev) => prev + 1);

  };
  const prevStep = () => {
    if(step === 5 && !isQuizComplete){
      setIsOpenLeave(true);
    }else if (step === 3 && !isMobile) {
    // On desktop, go straight back from Step 3 to Step 1
    setStep(1);
  }else{
      setStep((prev) => prev - 1);
    }
  };

  const uploadFilesToSupabase = async () => {
  console.log("📂 Initiating upload sequence for:", files);
  
  const uploadPromises = files.map(async (file) => {
    // Sanitize the file name: replace spaces and special characters with underscores
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
    
    // Create the final safe file path
    const filePath = `${Date.now()}-${cleanFileName}`; 
    console.log(`Uploading to safe path: ${filePath}`);

    const { data, error } = await supabase.storage
      .from("past-questions")
      .upload(filePath, file);

    if (error) {
      console.error(`🚨 Supabase Storage rejected "${file.name}":`, error.message);
      return null;
    }
    
    console.log(`✅ Staged asset successfully:`, data);

    const { data: { publicUrl } } = supabase.storage
      .from("past-questions")
      .getPublicUrl(filePath);

    return publicUrl;
  });

  const publicUrls = await Promise.all(uploadPromises);
  const validUrls = publicUrls.filter((url) => url !== null);
  console.log("🏁 Gathered public URLs for Gemini:", validUrls);
  return validUrls;
};

    const runSkoolAIEngine = async (mode) => {
    if (files.length === 0) {
      alert("Please upload at least one document before running the analysis.");
      return;
    }
    setIsLoading(true);

    try {
      // 1. Ingest files to permanent storage
      const uploadedUrls = await uploadFilesToSupabase();
      
      if (!uploadedUrls || uploadedUrls.length === 0) {
        throw new Error("File upload sequence returned an empty URL list. Check your Supabase RLS policies.");
      }

      // 2. Adjust prompt criteria relative to branching selection state
      

      // 3. Connect safely to your proxy backend Edge Function
      const { data, error } = await supabase.functions.invoke("skoolai-gemini", {
        body: { 
          mode: mode,
          fileUrls: uploadedUrls,
          questionsNumber: questionsNumber,
          prompt: "Please analyze these documents and generate practice questions based on the content."
         }
      });

      if (error) throw error;
      console.log("💡 Gemini AI Insights:", data);
      setAiResponse(data.text);
      nextStep(); // Advance the wizard step forward
    } catch (err) {
      console.error("💥 Pipeline Failure:", err);
      alert(`Something went wrong compiling your AI insights. Error details: ${err.message || err}`);
      return(<OfflineModal isOpen={isOffline} onClose={()=>setIsOffline(false)} handleRetryConnection={handleRetryConnection}/>)
    } finally {
      setIsLoading(false);
    }
  };

  // const runSkoolAIEngine = async () => {
  //   if (files.length === 0) {
  //     alert("Please upload at least one document before running the analysis.");
  //     return;
  //   }
  //   setIsLoading(true);

  //   try {
  //     // 1. Ingest files to permanent storage
  //     const uploadedUrls = await uploadFilesToSupabase();
      
  //     if (!uploadedUrls || uploadedUrls.length === 0) {
  //       throw new Error("File upload sequence returned an empty URL list. Check your Supabase RLS policies.");
  //     }

  //     // 2. Adjust prompt criteria relative to branching selection state
      

  //     // 3. Connect safely to your proxy backend Edge Function
  //     const { data, error } = await supabase.functions.invoke("skoolai-gemini", {
  //       body: { 
  //         mode: selectedOption,
  //         fileUrls: uploadedUrls,
  //         prompt: "Please analyze these documents and generate practice questions based on the content."
  //        }
  //     });

  //     if (error) throw error;
  //     console.log("💡 Gemini AI Insights:", data.text);
  //     console.log("it does not work!")
  //     setAiResponse(data.text);
  //     console.log("Ai response state updated:", aiResponse);
  //     nextStep(); // Advance the wizard step forward
  //   } catch (err) {
  //     console.error("💥 Pipeline Failure:", err);
  //     alert(`Something went wrong compiling your AI insights. Error details: ${err.message || err}`);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleOptionChange = (e) => {
    setSelectedOption(e.target.id);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="">
            <div className="">
            <div className="w-full mx-auto md:flex md:flex-col md:items-center">
              <img src={avatar} className="h-14 w-auto my-3" alt="Avatar" />
              <h1 className="text-[#989898] md:text-center">Hi there 👋,</h1>
              <h1 className="text-2xl text-[#424242] font-regular md:text-center">
                How can I help you <br /> today?
              </h1>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="my-7 flex flex-col justify-center items-center gap-4 md:flex md:flex-row max-w-[700px] md:mx-auto"
            >
              <label
                htmlFor="analysis"
                className={`cursor-pointer flex flex-col gap-4 border-2 rounded-2xl p-3.5 transition-all w-full ${selectedOption === "analysis" ? "border-[#0052cc] bg-[#f0f7ff]" : "border-transparent bg-[#fafafa]"}`}
              >
                <span className="flex justify-between items-center">
                  <img
                    src={uploadAnalysis}
                    className="bg-[#ecf1fa] p-2 rounded-xl"
                    alt="Upload Analysis"
                  />
                  <input
                    type="radio"
                    id="analysis"
                    name="upload-type"
                    className="rounded-full accent-[#0052cc]"
                    checked={selectedOption === "analysis"}
                    onChange={handleOptionChange}
                  />
                </span>
                <span>
                  <h1 className="text-xl text-[#424242] my-2 font-medium">
                    Upload for Analysis
                  </h1>
                  <p className="text-[#989898] text-sm">
                    Upload your past questions and get repeated questions and
                    patterns to focus your study.
                  </p>
                </span>
              </label>

              <label
                htmlFor="to-ask"
                className={`cursor-pointer flex flex-col gap-4 border-2 rounded-2xl p-3.5 transition-all w-full ${selectedOption === "to-ask" ? "border-[#0052cc] bg-[#f0f7ff]" : "border-transparent bg-[#fafafa]"}`}
              >
                <div className="flex justify-between items-center">
                  <img
                    src={uploadToAsk}
                    className="bg-[#ecf1fa] p-2 rounded-xl"
                    alt="Upload to Ask"
                  />
                  <input
                    type="radio"
                    id="to-ask"
                    name="upload-type"
                    className="rounded-full accent-[#0052cc]"
                    checked={selectedOption === "to-ask"}
                    onChange={handleOptionChange}
                  />
                </div>
                <div>
                  <h1 className="text-xl text-[#424242] my-2 font-medium">
                    Upload to Ask or Practice
                  </h1>
                  <p className="text-[#989898] text-sm">
                    Upload any document (PDF, Word, image) to ask questions or
                    generate practice questions.
                  </p>
                </div>
              </label>
            </form>
            </div>
                <AnimatePresence>
                  {isAnalysisOpen && (
                    <>
                      {/* Backdrop Layer (Handles blur and click-outside-to-close) */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsAnalysisOpen(false)}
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
                        // onDragEnd={(event, info) => {
                        //   // If dragged down past 150px or dragged down fast, close it
                        //   if (info.offset.y > 150 || info.velocity.y > 500) {
                        //     setIsOpen(false);
                        //   }
                        // }}
                      >
                      
                        {/* Modal Content */}

                        <UploadForAnalysis 
                          selectedOption={selectedOption} 
                          files={files} 
                          setFiles={setFiles} 
                          isLoading={isLoading}
                          onActionTrigger={runSkoolAIEngine}
                          setStep={setStep}
                        />

                      </motion.div>
                      </div>
                    </>
                  )}
                </AnimatePresence>
          </div>
        );
      case 2:
        if(!isMobile){
          nextStep();
        }
        if (selectedOption === "analysis"){
        return(
          <UploadForAnalysis 
            selectedOption={selectedOption} 
            files={files} 
            setFiles={setFiles} 
            isLoading={isLoading}
            onActionTrigger={runSkoolAIEngine}
            setStep={setStep}
          />)
        }else if (selectedOption === "to-ask") {
          return (
          <UploadForAnalysis 
            selectedOption={selectedOption} 
            files={files} 
            setFiles={setFiles} 
            isLoading={isLoading}
            onActionTrigger={runSkoolAIEngine}
            setStep={setStep}
          />)
        }
        return null;
      case 3:
        return (
          <AiInsights aiResponse={aiResponse} nextStep={nextStep} questionsNumber={questionsNumber} setQuestionsNumber={setQuestionsNumber} onActionTrigger={runSkoolAIEngine} />
        );
      case 4:
        return(
          <GeneratedQuestions questionsNumber={questionsNumber} aiResponse={aiResponse} setStep={setStep} setIsQuizComplete={setIsQuizComplete} />
        );
      case 5:
        return(
          <>
          <Quiz questionsNumber={questionsNumber} aiResponse={aiResponse} isQuizComplete={isQuizComplete} setIsQuizComplete={setIsQuizComplete} prevStep={prevStep} setStep={setStep} />
          <LeaveAssessment isOpenLeave={isOpenLeave} setIsOpenLeave={setIsOpenLeave} setStep={setStep} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="font-geist h-dvh p-4 flex flex-col max-w-[1200px] mx-auto justify-between">
      <div>
        {step > 1 && !isLoading && (
          <button
            onClick={prevStep}
            className="my-4 bg-[#FAFAFA] w-fit p-4 rounded-full hover:bg-gray-100 transition-colors lg:inline"
          >
            <img src={backArrow} alt="Back" className="h-6 w-6" />
          </button>
        )}
        <div className="grow">{renderStep()}</div>
      </div>
      
      <div className="flex flex-col items-center w-full">
        {step === 1 && (
          <button
            onClick={()=>{
              if(!isMobile){
                setIsAnalysisOpen(true);
              }else{
                nextStep();
              }
            }}
            className="bg-[#0052CC] text-white w-50 max-w-md py-3.5 rounded-2xl font-medium hover:bg-[#0041a3] transition-colors shadow-sm"
          >
            Next
          </button>
        )}
      </div>
      <OfflineModal isOpen={isOffline} onClose={()=>setIsOffline(false)} handleRetryConnection={handleRetryConnection}/>
    </div>
  );
}

export default MainPage;