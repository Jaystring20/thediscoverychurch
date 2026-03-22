import { MainLayout } from "@/components/layout/MainLayout";
import { CampFeedbackForm } from "@/components/camp/CampFeedbackForm";
import { QRCodeSVG } from "qrcode.react";
import { Tent } from "lucide-react";

const FEEDBACK_URL = "https://thediscoverychurch.lovable.app/camp-feedback";

const CampFeedback = () => {
  return (
    <MainLayout>
      <section className="min-h-screen py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <Tent className="h-12 w-12 text-primary mx-auto mb-3" />
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
              Camp Meeting Feedback
            </h1>
            <p className="text-muted-foreground">
              Help us make the next camp meeting even better
            </p>
          </div>

          <CampFeedbackForm />

          <div className="mt-12 text-center">
            <p className="text-xs text-muted-foreground mb-3">Share this form with other campers</p>
            <div className="inline-block p-4 bg-white rounded-xl shadow-sm border">
              <QRCodeSVG value={FEEDBACK_URL} size={140} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Scan to give feedback</p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default CampFeedback;
