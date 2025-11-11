"use client";

import { useCallback, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Check,
  Copy,
  Download,
  ImageIcon,
  Loader2,
  Paintbrush,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useDropzone } from "react-dropzone";
import Image from "next/image";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { toast } from "sonner";
import axios from "axios";


interface EditResult{
   url:string;
   prompt:string;
   timestamp:number;
   imageCount?:number;
   type:"edit" | "generate"
}

const ImageEditor = () => {
  const [activeTap, setActiveTap] = useState("edit");
  const [prompt, setPrompt] = useState("");
  const [progress, setProgress] = useState(0);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewsImages, setPreviewsImages] = useState<string[]>([]);
  const [result, setResult] = useState<EditResult[]>([]);
  const [isprocessing, setIsprocessing] = useState(false);
  const [IsDownloading, setIsDownloading] = useState(false);
  const [iscopied, setIscopied] = useState(false);


  const onDrop = useCallback((acceptedFiles: File[]) => {
    setSelectedImages(prev=>[...prev, ...acceptedFiles]);

    const PreparePreviewImages = acceptedFiles.map((file) => {
      return new Promise<string>((resolve, rejects) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(PreparePreviewImages).then((preview) => {
      setPreviewsImages(prev=>[...prev, ...preview]);
    });
  }, []);

  const { getInputProps, isDragActive, getRootProps } = useDropzone({
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".svg", ".wepb"],
    },
    multiple: true,
    onDrop: onDrop,
    maxFiles: 5,
    maxSize: 10 * 1024 * 1024,
  });

  const convertToBase64=(image:File)=>{
    return new Promise((resolve, reject)=>{
      const reader=new FileReader()
      reader.readAsDataURL(image)
      reader.onload=()=> resolve(reader.result as string)
      reader.onerror=()=> reject(new Error("Failed to read image"))
    })
  }


  const handleProcessImage=async()=>{

    if(activeTap==="edit" && (selectedImages.length===0 || !prompt.trim())){
      toast.error("Please upload at least one image and enter a prompt")
      return
    }

     if(activeTap==="generate" && !prompt.trim()){
      toast.error("Please enter a prompt for image genaration")
      return
    }

    setIsprocessing(true)
    setProgress(0)

    try {
    setProgress(10)

      let request :any={prompt:prompt.trim()}
      let apiEndPont="/api/image-edit"

      if(activeTap==="edit"){
        
      const base64Image=await Promise.all(selectedImages.map(file=> convertToBase64(file)))
      // console.log("base64Image ", base64Image)
      request.image=base64Image
       setProgress(20)
      }else{
 setProgress(20)
        apiEndPont="/api/generate";

      }
    setProgress(30)

      const res=await axios.post(apiEndPont,request)
      let data=res.data
      // console.log(data)
    setProgress(75)
    console.log(data)

      if(data.success && (data.url)){
        const newResult:EditResult={
          url:data.url ,
          prompt:data.prompt,
          timestamp:Date.now(),
          type:activeTap==="edit"?"edit":"generate"
        }
        setProgress(100)
        setIsprocessing(false)
        toast.success(`Image ${activeTap==="edit"?"edited":"generated"} successfully`)
        setResult(prev=>[newResult, ...prev])
      }else{
        throw new Error(data.error || "Failed to process image")
      }
      
    } catch (error) {
      toast.error("Failed to process image");
      setIsprocessing(false);
      setProgress(0)
    }
  }
 

  const remove_image_to_edit=(index:number):void=>{
    setPreviewsImages((prev)=>prev.filter((_,i)=> i !==index))
    setSelectedImages((prev)=>prev.filter((_,i)=> i !==index))
  }

  // handle download 
   const handleDownload=async({url, filename}:{url:string, filename:string})=>{
    setIsDownloading(true)
        try {
          const res=await fetch(url)
          const blob=await res.blob()
          const downloadUrl=window.URL.createObjectURL(blob)
          const link=document.createElement("a")
          link.href=downloadUrl
          link.download=filename
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          window.URL.revokeObjectURL(downloadUrl)
        } catch (error) {
          toast.error("Failed to download")
        }finally{
          setIsDownloading(false)
        }
   }

  //  handle copy

  const copyClipboard=(text:string)=>{
    setIscopied(true)
    navigator.clipboard.writeText(text)

    setTimeout(()=>{
      setIscopied(false)
    },4000)
  }
  return (
    <div className="max-w-6-xl mx-auto space-y-6 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none ">
          <CardHeader >
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              {activeTap === "edit" ? "Upload & Edit " : "Generate Image"}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <Tabs
              defaultValue="edit"
              className="min-w-full"
              onValueChange={setActiveTap}
              value={activeTap}
            >
              <TabsList className="w-full mb-5">
                <TabsTrigger className="cursor-pointer " value="edit">
                  {" "}
                  <Paintbrush className="w-5 h-5" /> Edit Image
                </TabsTrigger>
                <TabsTrigger className="cursor-pointer " value="generate">
                  {" "}
                  <Sparkles className="w-5 h-5" />
                  Generate Image
                </TabsTrigger>
              </TabsList>
              <TabsContent value="edit" className="space-y-8">
                {/* upload for editing */}
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                  ${
                    isDragActive
                      ? "border-primary bg-primary/10"
                      : " border-muted-foreground/25 hover:border-primary/50"
                  }
                  `}
                >
                  <input {...getInputProps()} />
                  {previewsImages.length > 0 ? (
                    <div className="space-y-4">
                      <div
                        className={`grid gap-3 ${
                          previewsImages.length === 1
                            ? "grid-cols-1"
                            : previewsImages.length === 2
                            ? "grid-cols-2"
                            : "grid-cols-2 md:grid-cols-3"
                        }`}
                      >
                        {previewsImages.map((prev, i) => (
                          <div key={i} className=" relative h-96">
                            <Image
                              src={prev}
                              key={1 + 2}
                              alt={`preview ${i + 2}`}
                              width={150}
                              height={150}
                              className="w-full object-cover rounded-lg h-full"
                            />
                            <div onClick={(e)=>{
                              e.stopPropagation()
                              remove_image_to_edit(i)}
                              
                              } className="absolute top-1 right-1 bg-black text-white   px-1 py-1 rounded group transition-all">
                             <span className=" group-hover:hidden px-1.5"> {i + 1}</span>
                              <X className=" hidden w-5 h-5 group-hover:inline"/>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="text-sm text-muted-foreground text-center w-full font-medium">
                        <p>{selectedImages.length} image(s) selected</p>
                        <p>Click or drag to replace images</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1 flex flex-col justify-center items-center">
                        <ImageIcon className="w-10 h-10 text-muted-foreground mb-4" />
                        <h2 className="text-2xl font-medium">
                          Drag & drop images
                        </h2>
                        <p className="text-muted-foreground ">
                          or click to browse (max 5 images, 10MB each)
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <div className="space-y-4">
                  <h2 className="text-2xl font-medium flex items-center gap-2 ">
                    <Paintbrush className="w-5 h-5 text-primary" /> Google
                    Nano-Banana
                  </h2>
                  <p className=" text-muted-foreground">
                    Google's latest image editing model in gemeni 2.5 Supports
                    natural scene editing and style transfer.
                  </p>
                </div>
              </TabsContent>

              {/* generate */}
              <TabsContent value="generate" className="space-y-8">
                <div className="flex flex-col items-center justify-center p-6 pt-9 space-y-1">
                  <Sparkles className="w-10 h-10 mb-6 text-foreground" />
                  <h2 className="text-2xl font-medium ">Ai Image Generation</h2>
                  <p className="text-muted-foreground">
                    Dsecribe what you want to create and ai will generatge it
                  </p>
                </div>

                <div className="space-y-4">
                  <h2 className="text-2xl font-medium flex items-center gap-2 ">
                    <Paintbrush className="w-5 h-5 text-primary" /> Google
                    Nano-Banana
                  </h2>
                  <p className=" text-muted-foreground">
                    Google's latest image editing model in gemeni 2.5 Supports
                    natural scene editing and style transfer.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
            <div className="flex flex-col space-y-6 mt-9">
              <div>
                <Label htmlFor="prompt">
                  {activeTap === "edit"
                    ? "Editing Prompt"
                    : "Generating Prompt"}
                </Label>
                <Textarea
                onChange={(e)=> setPrompt(e.target.value)}
                  rows={3}
                  placeholder={
                    activeTap === "edit"
                      ? "Describe what you want to do with the image.."
                      : "Describe here image to generate.."
                  }
                  id="prompt"
                  className=" resize-none  my-3"
                />

                <p className="text-muted-foreground text-sm">
                  Example: "a tiger fighting with lion in acity, realistic photo
                  8k"
                </p>
              </div>
              <Button
              onClick={handleProcessImage}
                disabled={
                  (activeTap === "edit" &&
                    (selectedImages.length === 0 || !prompt.trim())) ||
                  (activeTap === "generate" && !prompt.trim()) ||
                  isprocessing
                }
                className="w-full "
                size={"lg"}
              >
                {isprocessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {activeTap === "edit" ? (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        Edit{" "}
                        {selectedImages.length > 0
                          ? `${selectedImages.length} Image(s)`
                          : "Image"}
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate Image
                      </>
                    )}
                  </>
                )}
              </Button>
            {
              isprocessing && (
                  <div className="space-y-3 mt-6">
                <Progress value={progress} className="w-full " />
                <p className="text-sm text-muted-foreground ">
                  {
                    progress< 30?"Uploading image...":
                    progress<60?"Processing with nano-banana...":
                    progress<90?"Generating result...":"Almost done..."
                  }
                </p>
              </div>
              )
            }
            </div>
          </CardContent>
        </Card>
        <Card className="border-none ">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
            <span className="flex items-center">
              <ImageIcon className="w-4 h-4 mr-2"/>
              {`Results (${result.length})`}
            </span>
           {
            result.length>0&&   <Badge variant={"outline"} className="flex items-center border-0 cursor-pointer">
              <Trash2 className="w-4 h-4 mr-1"/>
              Clear
            </Badge>
           }
            </CardTitle>
              </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
           {
            result.length===0 ?(
              <div className="text-center py-30 text-muted-foreground flex items-center justify-center flex-col">
                <ImageIcon className="w-12 h-12 opacity-50"/>
                <p>No results yet</p>
                <p className="text-sm">Upload images and process them to see results here</p>
              </div>
            ):(
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 mt-8">
  {result.map((res, i) => (
    <div key={i} className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Badge variant={"secondary"}>
          {res.type === "generate" ? (
            <>
              <Sparkles className="w-4 h-4" />
              Generated
            </>
          ) : (
            <>
              <Paintbrush className="w-4 h-4" />
              {res.imageCount} Image{res.imageCount && res.imageCount > 1 ? "s" : ""} Edited
            </>
          )}
        </Badge>
        <span className="text-sm text-muted-foreground">
          {new Date(res.timestamp).toLocaleTimeString()}
        </span>
      </div>

      {/* FIXED IMAGE */}
      <div className="relative w-full max-h-[450px] overflow-auto bg-muted/20 rounded-lg">
        <Image
          src={res.url}
          alt="Result image"
          width={400}
          height={400}
          // sizes="100vw"
          style={{minHeight:"200px" }}
          className="w-full max-h-full object-contain rounded-lg"
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Prompt:</p>
        <p className="text-sm text-muted-foreground p-2 rounded bg-muted">{res.prompt}</p>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between pt-2 border-t gap-2">
        <Button className="flex-1" onClick={()=>{handleDownload({url:res.url, filename:`Image-edited-${i+1}`})}}>
          {
            IsDownloading?(
              <Loader2 className="w-4 h-4 animate-spin"/>
            ):<> 
             <Download className="w-3 h-3 mr-1" />
          Download
            </>
          }
        
        </Button>
        <Button className="flex-1" onClick={()=>copyClipboard(res.url)}>
          {
            iscopied?(
              <>
              <Check className="w-4 h-4 "/>
              Copied
              </>
            ):<>
             <Copy className="w-3 h-3 mr-1" />
          Copy URL
            </>
          }
         
        </Button>
      </div>
    </div>
  ))}
</div>

            )
           }
            </CardContent>
        
        </Card>
      </div>
    </div>
  );
};

export default ImageEditor;
