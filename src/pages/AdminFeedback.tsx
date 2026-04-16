import AdminLayout from "@/components/AdminLayout";
import { useState, useEffect } from "react";
import { feedbackApi, Feedback } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Trash2, Calendar, User, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeedbacks = async () => {
    try {
      const data = await feedbackApi.getAll();
      setFeedbacks(data);
    } catch (error) {
      toast.error("Failed to fetch feedbacks");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this feedback?")) return;
    try {
      await feedbackApi.delete(id);
      toast.success("Feedback deleted successfully");
      setFeedbacks(feedbacks.filter(f => f.id !== id));
    } catch (error) {
      toast.error("Failed to delete feedback");
    }
  };

  if (isLoading) return <AdminLayout>Loading feedbacks...</AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Feedback Moderation</h1>
        <p className="text-muted-foreground">Manage and moderate all event reviews and comments.</p>
      </div>

      <div className="space-y-4">
        {feedbacks.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-xl border">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground">No feedback found.</p>
          </div>
        ) : (
          feedbacks.map((f) => (
            <Card key={f.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className="p-6 md:w-1/4 bg-muted/20 border-r border-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-primary" />
                      <span className="font-semibold text-sm truncate">{f.User?.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {new Date(f.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex text-yellow-500 mt-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < f.rating ? "fill-current" : "text-muted"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <Badge variant="outline" className="mb-2">
                           {f.Event?.title || "Unknown Event"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(f.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-foreground italic">"{f.comment || "No comment provided."}"</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminFeedback;
