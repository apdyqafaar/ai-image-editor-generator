import ImageEditor from "@/components/Common-layouts/imageEditor";


export default function Home() {
  return (
 <div className="min-h-screen bg-background">
  <div className="container mx-auto p-4">
    <div className="text-center mb-b">
      <h1 className="text-4xl font-bold text-foreground mb-2">
        Ai Image Editor and Generator
      </h1>
      <p className="text-muted-foreground text-lg">
        Powered by Google's Nano-Banana Model
      </p>
    </div>

    {/* image fun componen */}
    <ImageEditor/>
  </div>
 </div>
  );
}
