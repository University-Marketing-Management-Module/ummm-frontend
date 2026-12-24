import Button from "./Button";

type Props = {
    page: number; // 0-based, like PageResponse.page
    size: number;
    totalElements: number;
    onPageChange: (page: number) => void;
};

// Previous / Next buttons for a PageResponse list.
export default function Pagination({ page, size, totalElements, onPageChange }: Props) {
    const pages = Math.max(1, Math.ceil(totalElements / Math.max(size, 1)));
    return (
        <div className="mt-3 flex items-center justify-between text-sm">
            <span>Page {page + 1} of {pages} ({totalElements} records)</span>
            <div className="flex gap-2">
                <Button variant="secondary" disabled={page <= 0} onClick={() => onPageChange(page - 1)}>Previous</Button>
                <Button variant="secondary" disabled={page + 1 >= pages} onClick={() => onPageChange(page + 1)}>Next</Button>
            </div>
        </div>
    );
}