"use client";

import { inputCls } from "@/lib/consts";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Category = {
  _id: string;
  name: string;
  icon?: string;
  children?: {
    _id: string;
    name: string;
    icon?: string;
  }[];
};

type Props = {
  categories: Category[];
  value: string;
  onChange: (value: string) => void;
};

export default function CategoryDropdown({
  categories,
  value,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<Category | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [childPosition, setChildPosition] = useState({
    top: 0,
    left: 0,
  });

  // const selectedCategory = categories.find((c) => c._id === value);
  const selectedCategory = categories
    .flatMap((category) => [category, ...(category.children ?? [])])
    .find((category) => category._id === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setHoveredCategory(null);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      {/* Main button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          inputCls,
          "w-full text-left flex items-center justify-between",
        )}
      >
        <span>
          {selectedCategory
            ? `${selectedCategory.icon ?? ""} ${selectedCategory.name}`
            : "Select Category…"}
        </span>

        <span>
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>

      {open && (
        <div className="absolute">
          <div className="w-64 rounded-md border bg-white shadow-lg">
            <div className="max-h-72 overflow-y-auto">
              {categories.map((category) => {
                const hasChildren = (category.children?.length ?? 0) > 0;

                return (
                  <div key={category._id} className="relative">
                    <button
                      type="button"
                      onMouseEnter={(e) => {
                        if (hasChildren) {
                          const rect = e.currentTarget.getBoundingClientRect();

                          setHoveredCategory(category);

                          setChildPosition({
                            top: rect.top,
                            left: rect.right + 4,
                          });
                        } else {
                          setHoveredCategory(null);
                        }
                      }}
                      onClick={() => {
                        if (!hasChildren) {
                          onChange(category._id);
                          setOpen(false);
                          setHoveredCategory(null);
                        }
                      }}
                      className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-gray-100"
                    >
                      <span>
                        {category.icon ?? ""} {category.name}
                      </span>

                      {hasChildren && <ChevronRight className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Child menu */}
          {hoveredCategory?.children?.length ? (
            <div
              className="fixed z-[9999] w-64 rounded-md border bg-white shadow-lg"
              style={{
                top: childPosition.top,
                left: childPosition.left,
              }}
              onMouseLeave={() => {
                setHoveredCategory(null);
              }}
            >
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {hoveredCategory.children.map((child: any) => (
                <button
                  key={child._id}
                  type="button"
                  onClick={() => {
                    onChange(child._id);
                    setOpen(false);
                    setHoveredCategory(null);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-100"
                >
                  <span>
                    {child.icon ?? ""} {child.name}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
