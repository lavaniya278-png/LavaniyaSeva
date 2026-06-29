import { toast } from "react-toastify";
import useSWR from "swr";
import { fetcher } from "../../utils/fetcher";

const Customers = () => {
    const { data, error, isLoading } = useSWR("/hotel/customers", fetcher);
    
  return (
    
    <div>
      <h2 className="text-xl font-semibold mb-4">Customers</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {customers.map(c => (
          <div className="panel" key={c._id}>
            <div className="flex justify-between"><div>{c.name}</div><div className="text-sm text-gray-500">{c.phone}</div></div>
            <div className="text-sm text-gray-600 mt-2">{c.email}</div>
          </div>
        ))}
      </div>
    </div>
    
  );
};

export default Customers;
