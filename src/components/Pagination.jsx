import { ArrowLeft, ArrowRight } from 'lucide-react'
export default function Pagination({ page, setPage, totalPage }) {
    return (
        <div className="flex items-center justify-center gap-2">
            <button
                title="Previous Page"
                className="border hover:bg-main hover:text-white cursor-pointer py-1 px-4 rounded disabled:border-gray-200 disabled:text-gray-200 disabled:cursor-not-allowed transition-all"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
            >
                <ArrowLeft />
            </button>
            <input
                type="text"
                value={page}
                className="w-16 text-center border py-1 px-4 rounded"
                onChange={(e) =>
                    setPage(() => {
                        if (e.target.value < 0) return 1
                        if (e.target.value > totalPage) return totalPage
                        return e.target.value
                    })
                }
            />
            <button
                title="Next Page"
                className="border hover:bg-main hover:text-white cursor-pointer py-1 px-4 rounded disabled:border-gray-200 disabled:text-gray-200 disabled:cursor-not-allowed transition-all"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPage}
            >
                <ArrowRight />
            </button>
        </div>
    )
}
