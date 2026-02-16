'use client';

import { useState, useTransition, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { addBookmark, getBookmarkSuggestions } from '@/lib/actions/bookmarks';
import { useToast } from '@/hooks/use-toast';
import { Plus, Sparkles, Loader2 } from 'lucide-react';

export default function AddBookmarkDialog() {
  const [open, setOpen] = useState(false);
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const [isSaving, startSavingTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const handleGetSuggestion = () => {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const url = formData.get('url') as string;

    if (!url) {
      toast({
        variant: 'destructive',
        title: 'URL Required',
        description: 'Please enter a URL to get suggestions.',
      });
      return;
    }

    startSuggestionTransition(async () => {
      const result = await getBookmarkSuggestions(url);
      if (result.error || !result.data) {
        toast({
          variant: 'destructive',
          title: 'Suggestion Failed',
          description: result.error || 'Could not fetch suggestions for this URL.',
        });
      } else if (formRef.current) {
        const titleInput = formRef.current.elements.namedItem('title') as HTMLInputElement;
        const descriptionTextarea = formRef.current.elements.namedItem('description') as HTMLTextAreaElement;
        if(titleInput) titleInput.value = result.data.title;
        if(descriptionTextarea) descriptionTextarea.value = result.data.description;
      }
    });
  };

  const handleSave = async (formData: FormData) => {
    startSavingTransition(async () => {
      const result = await addBookmark(formData);
      if (result?.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to save bookmark. Please check the details and try again.',
        });
      } else {
        toast({
          title: 'Success!',
          description: 'Your bookmark has been saved.',
        });
        setOpen(false);
        formRef.current?.reset();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Bookmark
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add a new bookmark</DialogTitle>
          <DialogDescription>
            Enter the URL, and we can suggest a title and description for you.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={handleSave}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="url" className="text-right">
                URL
              </Label>
              <Input id="url" name="url" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <div className="col-span-4 flex justify-end">
                <Button type="button" variant="ghost" size="sm" onClick={handleGetSuggestion} disabled={isSuggesting}>
                  {isSuggesting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Suggest
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input id="title" name="title" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right pt-2">
                Description
              </Label>
              <Textarea id="description" name="description" className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Bookmark
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
