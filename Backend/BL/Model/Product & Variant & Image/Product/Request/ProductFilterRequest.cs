using System;
using System.Collections.Generic;
using System.Text;



namespace BL.Model.Product___Variant___Image.Product.Request
{
    public class ProductFilterRequest
    {
        public string? Name { get; set; }
        public string? SKU { get; set; }
        public int? MainCategoryId { get; set; }
        public int? SubCategoryId { get; set; }
        public int? BrandId { get; set; }
        public bool? IsActive { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? StockStatus { get; set; } // "all", "available", "low", "out"
                                                 // الـ Sorting والـ Pagination
        public string? SortBy { get; set; } // newest, priceHigh, etc.
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }
}

