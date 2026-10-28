import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Offline from '../../assets/offline.png'
import OfflineDesktop from '../../assets/offline-desktop.png'
import useMobile from '../../hooks/useMobile';


export default function ConnectionLostModal({ isOpen, onClose, handleRetryConnection }) {
  const isMobile = useMobile();
  // // Define drag threshold to trigger close (in pixels)
  // const DRAG_THRESHOLD = 100;

  // const handleDragEnd = (event, info) => {
  //   // If dragged down past the threshold, close the modal
  //   if (info.offset.y > DRAG_THRESHOLD || info.velocity.y > 500) {
  //     onClose();
  //   }
  // };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    // Clean up style if the component unmounts abruptly
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            className="fixed inset-0 z-50 bg-[#1C1C1C]/15 backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // onClick={onClose}
          />

          {/* Bottom Sheet Container */}
          <div className="fixed inset-0 bottom-0 z-50 flex items-end justify-center pointer-events-none p-0 md:items-center md:p-4">
            <motion.div
              className="relative w-full max-w-md bg-white rounded-t-[30px] p-6 pb-10 shadow-2xl pointer-events-auto md:rounded-[30px]  dark:border-zinc-800 touch-none"
              initial={ isMobile ? { y: '100%', opacity: 1 } : { opacity: 0, scale: 0.95, y: 0 } }
              animate={ isMobile ? { y: 0, opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={ isMobile ? { y: '100%', opacity: 1 } : { opacity: 0, scale: 0.95, y: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              drag={isMobile ? "y" : false}
              dragConstraints={{ top: 0, bottom: 0}} // Prevent dragging upwards
              dragElastic={{ top: 0.1, bottom: 0.8 }}
              onDragEnd={(e, info) => {
                if (isMobile && info.offset.y > 100) {
                  onClose();
                }
              }}
            >
              {/* Drag Handle Indicator */}
              <div className="w-full flex justify-center pb-5 cursor-grab active:cursor-grabbing md:hidden">
                <div className="w-7.5 h-1 bg-[#d5d5d5] rounded-full" />
              </div>

              {/* Modal Content */}
              <div className="text-center flex flex-col gap-3 items-center font-geist">
                <div className='flex flex-col items-center md:flex-col-reverse'>
                  {!isMobile && <hr style={{ color: '#d5d5d5', backgroundColor: '#d5d5d5', margin: '30px 0', width: '100%'}}/>}
                  <img src={isMobile ? Offline : OfflineDesktop} alt="offline status image" className={isMobile ? 'mb-3 w-36 h-36' : ''} />
                  <div className='my-3'>
                  <h3 className="text-2xl font-medium text-[#4f4f4f] md:text-start">
                    Connection Lost
                  </h3>
                  <p className="text-sm text-[#989898] md:text-start">
                    Check your data or wifi and we'll pick up right where you left off.
                  </p>
                  </div>
                </div>
                {/* Retry Button */}
                <button
                  onClick={handleRetryConnection}
                  className="bg-[#0052CC] text-[20px] text-white px-6 py-3 block mx-auto rounded-full"
                >
                  Try again
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}