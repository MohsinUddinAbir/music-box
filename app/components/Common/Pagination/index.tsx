import { MouseEvent, useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function Pagination({ totalPages, currentPage, onPageChange }: Props) {
  const handlePageClick = (ev: MouseEvent<HTMLButtonElement>, page: number) => {
    ev.preventDefault();
    onPageChange(page);
  };

  return (
    <nav className="mt-3 flex justify-between" aria-label="Page navigation">
      <div></div>
      <ul className="flex items-center -space-x-px h-10 text-base">
        <li>
          <button
            disabled={currentPage <= 1}
            onClick={(ev) => handlePageClick(ev, 1)}
            className="flex items-center justify-center px-4 h-10 ms-0 leading-tight text-gray-500 bg-white border border-e-0 border-gray-300 rounded-s-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <FiChevronsLeft size={22} />
          </button>
        </li>
        <li>
          <button
            disabled={currentPage <= 1}
            onClick={(ev) => handlePageClick(ev, currentPage > 1 ? currentPage - 1 : 1)}
            className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <FiChevronLeft size={22} />
          </button>
        </li>

        {currentPage - 2 >= 1 && (
          <li>
            <button
              onClick={(ev) => handlePageClick(ev, currentPage - 2)}
              className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              {currentPage - 2}
            </button>
          </li>
        )}
        {currentPage - 1 >= 1 && (
          <li>
            <button
              onClick={(ev) => handlePageClick(ev, currentPage - 1)}
              className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              {currentPage - 1}
            </button>
          </li>
        )}
        <li>
          <button
            disabled
            aria-current="page"
            className="z-10 flex items-center justify-center px-4 h-10 leading-tight text-blue-600 border border-blue-300 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-700 dark:text-white"
          >
            {currentPage}
          </button>
        </li>
        {currentPage + 1 <= totalPages && (
          <li>
            <button
              onClick={(ev) => handlePageClick(ev, currentPage + 1)}
              className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              {currentPage + 1}
            </button>
          </li>
        )}
        {currentPage + 2 <= totalPages && (
          <li>
            <button
              onClick={(ev) => handlePageClick(ev, currentPage + 2)}
              className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              {currentPage + 2}
            </button>
          </li>
        )}

        <li>
          <button
            disabled={currentPage >= totalPages}
            onClick={(ev) => handlePageClick(ev, currentPage < totalPages ? currentPage + 1 : totalPages)}
            className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <FiChevronRight size={22} />
          </button>
        </li>
        <li>
          <button
            disabled={currentPage >= totalPages}
            onClick={(ev) => handlePageClick(ev, totalPages)}
            className="flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <FiChevronsRight size={22} />
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
