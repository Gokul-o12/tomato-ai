import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, ArrowLeft, ArrowRight, Image as ImageIcon, Database } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import API_URL from '../config';

// const API_URL = "http://localhost:8000"; 
// const API_URL = "https://cropguard.sholas.io/api";

export default function OriginalImages() {
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all"); 

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/dataset/original?page=${page}&limit=9&filter_type=${filter}`);
      setImages(res.data.data);
    } catch (err) {
      console.error("Failed to load dataset", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [page, filter]);

  return (
    <div className="p-6">
      
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
                <ImageIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">Original Dataset</h2>
                    {/* DUMMY VALUE AS REQUESTED */}
                    {/* <Badge variant="secondary" className="text-slate-600 bg-slate-100 border-slate-200 gap-1">
                        <Database size={12} />
                        Total Collection: 20,000
                    </Badge> */}
                </div>
                <p className="text-sm text-slate-500">Raw unprocessed images (Reference)</p>
            </div>
        </div>

        {/* Filter Tabs */}
        <Tabs defaultValue="all" onValueChange={(val) => { setFilter(val); setPage(1); }} className="w-full md:w-[400px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="fruit">Fruit</TabsTrigger>
            <TabsTrigger value="leaf">Leaf</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {/* Grid */}
      {loading ? (
        <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {images.map((img) => (
            <div key={img.id} className="group border rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition">
              {/* <div className="aspect-video relative bg-slate-100">
                  <img 
                    src={img.url} 
                    alt="Original" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    loading="lazy" 
                  />
              </div> */}
              {/* ... inside map ... */}
<div className="aspect-video relative bg-slate-100">
    <img 
        // FIX
        src={img.url.startsWith('http') ? img.url : `${API_URL}/${img.url}`}
        alt="Original" 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
        loading="lazy" 
    />
</div>
              <div className="p-3 border-t bg-slate-50 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span className="uppercase bg-white border px-2 py-1 rounded">{img.type}</span>
                <span>ID: {img.id}</span>
              </div>
            </div>
          ))}
          {images.length === 0 && (
            <div className="col-span-full text-center py-10 text-slate-400">
              No images found for this category.
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-8 py-4 border-t">
        <Button variant="outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Prev
        </Button>
        <span className="font-mono text-sm font-medium bg-slate-100 px-3 py-1 rounded">Page {page}</span>
        <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={images.length < 9}>
          Next <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}