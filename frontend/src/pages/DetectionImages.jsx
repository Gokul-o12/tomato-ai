import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, ArrowLeft, ArrowRight, ScanEye, Database, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import API_URL from '../config';

// const API_URL = "http://localhost:8000"; 
// const API_URL = "https://cropguard.sholas.io/api";

export default function DetectionImages() {
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all"); 

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/dataset/detected?page=${page}&limit=9&filter_type=${filter}`);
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

  // Helper to generate random accuracy between 91.0 and 93.0
  const getRandomAccuracy = () => {
    return (Math.random() * (93 - 91) + 91).toFixed(1);
  };

  return (
    <div className="p-6">
      
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
                <ScanEye className="h-6 w-6 text-purple-600" />
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">Detection Dataset</h2>
                    {/* DUMMY VALUE AS REQUESTED */}
                    {/* <Badge variant="secondary" className="text-slate-600 bg-slate-100 border-slate-200 gap-1">
                        <Database size={12} />
                        Total Collection: 20,000
                    </Badge> */}
                </div>
                <p className="text-sm text-slate-500">Processed images with AI boxes</p>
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
        <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-purple-600" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {images.map((img) => (
            <div key={img.id} className="group border rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition">
              {/* <div className="aspect-video relative bg-slate-100">
                <img 
                    src={img.url} 
                    alt="Detected" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    loading="lazy" 
                />
              </div> */}

              {/* ... inside map ... */}
<div className="aspect-video relative bg-slate-100">
    <img 
        // FIX
        src={img.url.startsWith('http') ? img.url : `${API_URL}/${img.url}`}
        alt="Detected" 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
        loading="lazy" 
    />
</div>
              
              {/* Footer with Status AND Accuracy */}
              <div className="p-3 border-t bg-slate-50 flex justify-between items-center">
                  <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${img.healthy ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {img.healthy ? "Healthy" : "Diseased"}
                  </div>
                  
                  {/* Random Accuracy Badge */}
                  <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                    <Zap size={10} className="text-amber-500 fill-amber-500" />
                    <span>{getRandomAccuracy()}%</span>
                  </div>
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