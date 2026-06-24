import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"
import type { Project } from "../types";
import { iframeScript } from "../assets/assets";
import EditorPanel from "./EditorPanel";
import LoaderSteps from "./LoaderSteps";


interface ProjectPreviewProps{
    project: Project;
    isGenerating: boolean;
    device?: 'phone' | 'tablet' | 'desktop';
    showEditorPanel?: boolean;
}


export interface ProjectPreviewRef {
    getCode: ()=> string | undefined;
}

const ProjectPreview = forwardRef<ProjectPreviewRef, ProjectPreviewProps>(({project, isGenerating, device = 'desktop', showEditorPanel = true}, ref) => {

    const iframeRef =useRef<HTMLIFrameElement>(null)
    const [selectedElement, setSelectedElement] = useState<any>(null)

    console.log("project:", project);
    console.log("CODE:", project.current_code);

    const resolutions = {
        phone: 'w-[412px]',
        tablet: 'w-[768px]',
        desktop: 'w-full'
    }

    useImperativeHandle(ref, ()=>({
      getCode: ()=>{
        const doc = iframeRef.current?.contentDocument;
        if(!doc) return undefined;

        // 1. Remove our selection class / attributes / outline from all elements
        doc.querySelectorAll('.ai-selected-element,[data-ai-selected]').forEach((el)=>{
          el.classList.remove('ai-selected-element');
          el.removeAttribute('data-ai-selected');
          (el as HTMLElement).style.outline = '';
        })

        // 2. Remove injected style + script from the document
        const previewStyle = doc.getElementById('ai-preview-style');
        if(previewStyle) previewStyle.remove();

        const previewScript = doc.getElementById('ai-preview-script');
        if (previewScript) previewScript.remove();

        // 3. Serialize clean HTML
        const html = doc.documentElement.outerHTML;
        return html;
      }
    }))

    useEffect(()=>{
        const handleMessage = (event: MessageEvent)=>{
            if(event.data.type ==='ELEMENT_SELECTED'){
              setSelectedElement(event.data.payload);
            }else if(event.data.type === 'CLEAR_SELECTION'){
              setSelectedElement(null)
            }
        }
        window.addEventListener('message', handleMessage);
        return ()=> window.removeEventListener('message', handleMessage)
    },[])

    const handleUpdate = (updates: any)=>{
      if(iframeRef.current?.contentWindow){
        iframeRef.current.contentWindow.postMessage({
          type: 'UPDATE_ELEMENT',
          payload: updates
        }, '*')
      }
    }

    const injectPreview = (html: string)=>{
      return html;
    }


  return (
    <div className='relative h-full bg-gray-900 flex-1 rounded-xl overflow-hidden max-sm:ml-2'>
      {project.current_code ? (
        <>
        <iframe 
          ref={iframeRef}
          srcDoc={`
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="UTF-8" />
                <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
              </head>
              <body>
                ${project.current_code || "<h1 style='color:white'>No Code</h1>"}
              </body>
            </html>
            `}
          className="h-full w-full"
        />
        </>
      ): isGenerating ? (
        <LoaderSteps />
      ) : (
        <div className="flex items-center justify-center h-full text-white">
          <p>No preview available</p>
        </div>
      )}
    </div>
  )
})

export default ProjectPreview
